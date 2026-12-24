'use strict';

// Godot's IDBFS mirrors this tab's files over the shared IndexedDB, deleting
// whatever the tab has never seen. A second tab therefore erased characters
// created in the first. Save only what this tab changed since its last sync.
function planSave(base, local, remote) {
  const time = e => e && e.timestamp.getTime();
  const create = new Set(Object.keys(local).filter(key => time(local[key]) !== base[key]));
  // Loading fails if a file's folder is missing from the database.
  for (const key of [...create]) {
    for (let at = key.lastIndexOf('/'); at > 0; at = key.lastIndexOf('/', at - 1)) {
      const dir = key.slice(0, at);
      if (local[dir] && !remote[dir]) create.add(dir);
    }
  }
  // A file this tab deleted stays if another tab has rewritten it since.
  const remove = Object.keys(base).filter(key => !local[key] && time(remote[key]) === base[key]);
  return { create: [...create], remove };
}
const snapshot = entries => Object.fromEntries(Object.entries(entries).map(([key, e]) => [key, e.timestamp.getTime()]));

module.exports = function keepOtherTabs(source) {
  function patch(pattern, replacement) {
    if (source.split(pattern).length !== 2) throw new Error('Review save sync for this Godot template: ' + pattern);
    source = source.replace(pattern, () => replacement);
  }
  patch('reconcile:(src,dst,callback)=>{var total=0;', `reconcile:(src,dst,finish)=>{const callback=err=>{if(!err)IDBFS.synced=(${snapshot})(src.entries);finish(err)};var total=0;`);
  patch('if(!src.entries[key]){remove.push(key);total++}}if(!total){return callback(null)}',
    `if(!src.entries[key]){remove.push(key);total++}}if(dst.type==="remote"){({create,remove}=(${planSave})(IDBFS.synced||{},src.entries,dst.entries));total=create.length+remove.length}if(!total){return callback(null)}`);
  return source;
};
module.exports.planSave = planSave;
module.exports.snapshot = snapshot;

'use strict';

// Godot 4.7's Emscripten loader fills each GL table up to a shared, ever
// increasing ID. Recycle deleted names within their own object type only.
module.exports = function reuseWebGLIds(source) {
  function patch(pattern, replacement) {
    if (source.split(pattern).length !== 2) {
      throw new Error('Review WebGL ID handling for this Godot template: ' + pattern);
    }
    source = source.replace(pattern, replacement);
  }
  const allocate = 'getNewId:table=>{';
  const counter = 'var ret=GL.counter++;';
  patch(allocate + counter, allocate + 'if(table.freeIds?.length)return table.freeIds.pop();' + counter);
  for (const type of ['buffers', 'vaos', 'textures', 'framebuffers', 'renderbuffers', 'queries', 'syncs']) {
    const table = 'GL.' + type;
    // In particular, deleting VAO zero or an already deleted name is a no-op.
    patch(table + '[id]=null', `if(${table}[id]){(${table}.freeIds??=[]).push(id);${table}[id]=null}`);
  }
  return source;
};

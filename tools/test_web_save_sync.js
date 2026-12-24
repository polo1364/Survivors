// Two tabs sharing one save database must not erase or roll back each other's files.
const assert = require('node:assert/strict');
const { planSave, snapshot } = require('./web_save_sync');
const db = {};
const at = t => ({ timestamp: new Date(t) });
function tab() {
  const files = { ...db };
  let base = snapshot(files);
  return { files, save() {
    const { create, remove } = planSave(base, files, db);
    for (const k of create) db[k] = files[k];
    for (const k of remove) delete db[k];
    base = snapshot(files);
  } };
}
db['/userfs'] = at(1); db['/userfs/a'] = at(1); db['/userfs/other-game'] = at(1);
const one = tab(), two = tab();
one.files['/userfs/new'] = at(2); one.save();
two.files['/userfs/settings'] = at(3); two.save();
assert(db['/userfs/new'], '另一個分頁新增的角色要留著');
assert(db['/userfs/other-game'], '其他遊戲的檔案要留著');
one.files['/userfs/a'] = at(4); one.save();
two.files['/userfs/settings'] = at(5); two.save();
assert.equal(db['/userfs/a'].timestamp.getTime(), 4, '沒動過的舊檔不可蓋掉較新的進度');
delete two.files['/userfs/settings']; two.save();
assert(!db['/userfs/settings'], '自己刪掉的檔案要刪除');
delete two.files['/userfs/a']; two.save();
assert(db['/userfs/a'], '另一個分頁更新過的檔案不可刪');
two.save(); assert(db['/userfs/a']);
for (const k in db) delete db[k];
one.files['/userfs/new'] = at(6); one.save();
assert(db['/userfs'] && db['/userfs/new'], '資料庫被清空時要補回資料夾');
console.log('web save sync ok');

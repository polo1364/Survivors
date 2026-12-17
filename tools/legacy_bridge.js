// Same-origin reads only. Never replace the older game's saves.
window.legacyBackup = function () {
  const result = {tag:'rpg-survivors-backup', v:1, saves:{}, runs:{}};
  try {
    for (let i=0; i<9; i++) {
      const suffix = i ? '_s'+i : '';
      const save = localStorage.getItem('rpgs_save_v1'+suffix);
      const run = localStorage.getItem('rpgs_run_v1'+suffix);
      if (save) result.saves[i] = save;
      if (run) result.runs[i] = run;
    }
    result.opts = localStorage.getItem('rpgs_opts');
    result.slot = Number(localStorage.getItem('rpgs_slot')) || 0;
  } catch { return '{}'; }
  return JSON.stringify(result);
};
window.pickLegacy = function (callback) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = async () => {
    const file = input.files[0];
    if (file) callback(file.size<=16777216 ? await file.text().catch(()=>'{}') : '{}');
  };
  input.click();
};

// Resolve the same source that BattleEffects.image_command draws.
const assert=require('node:assert/strict');
const jobs='swordsman bladesaint berserker knight paladin assassin monk ranger thief mage chrono necro warlock spellblade engineer'.split(' ');
module.exports=function texture(cls,op){
  if(op.length<10)return 'sprites/battle/'+op[3];
  const job=jobs.indexOf(cls);
  assert(job>=0 && Number.isInteger(op[8]) && op[8]>=0 && op[8]<17,cls+' '+op[3]);
  assert(Number.isInteger(op[9]) && op[9]>=0 && op[9]<12);
  return 'skill_fx/'+job+'_'+op[8]+'.png';
};

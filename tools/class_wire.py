"""其餘職業的圖接線（2026-12-02，做法同 assassin_wire.py）：
python -I tools/class_wire.py <職業代號>      例：bladesaint、chrono
1. art_source/<前綴>_<代號><f>_<動作>/sheet.png 切成 assets/<代號><f>b_<動作>.png；頭像縮成 assets/portrait_<代號><f>.png。
2. art_source/allclass_groups.txt 裡這個職業的圖示總表切成 assets/<檔名>.png。
3. 把產生器用的檔名換成遊戲用的：天賦 tal_<職業><流派序號>_<節點> → tal_<流派代號>_<節點>；終極技升級 ultup_<職業>_<序號> → ultup_<技能代號>。
還沒畫好的會跳過並列出來。切完之後要重跑 tools/pd_pose.py，天裝武器另外跑 tools/weapon_fit.py。
"""
import io
import os
import shutil
import subprocess
import sys

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(ROOT, 'assets')
FRAMES = {'idle': 4, 'move': 6, 'attack': 4, 'hurt': 2, 'death': 6}
CLS = {
    'bladesaint': dict(pre='bs', keys=['bladesaint', 'bladeking', 'voidblade'], branches=['rapid', 'iaido', 'sworddance'], weapon='katana',
                       ults=['basic', 'flurry', 'stepin', 'flurryM', 'iai', 'calm', 'iaiM', 'flysword', 'swordarray', 'danceM']),
    'berserker': dict(pre='bz', keys=['berserker', 'destroyer', 'skyrender'], branches=['blood', 'cyclone', 'earth'], weapon='axe',
                      ults=['basic', 'rageslash', 'bloodlust', 'laststand', 'axespin', 'rush', 'spinM', 'quakeslash', 'daze', 'quakeM']),
    'necro': dict(pre='nc', keys=['necro', 'lich', 'hierophant'], branches=['undead', 'bone', 'plague'], weapon='scythe',
                  ults=['basic', 'raise', 'legion', 'undeadM', 'bonespear', 'bonespur', 'boneM', 'corpse', 'chainblast', 'corpseM']),
    'paladin': dict(pre='pl', keys=['paladin', 'templar', 'dawnguard'], branches=['radiant', 'verdict', 'sanct'], weapon='mace',
                    ults=['basic', 'holyshock', 'prayer', 'shieldM', 'judgehammer', 'twinhammer', 'hammerM', 'sanctum', 'refuge', 'sanctM']),
    'monk': dict(pre='mk', keys=['monk', 'grandmaster', 'skyfist'], branches=['fist', 'qi', 'tremor'], weapon='knuckle',
                 ults=['basic', 'combo', 'inch', 'comboM', 'qiball', 'gather', 'qiM', 'stomp', 'vajra', 'stompM']),
    'knight': dict(pre='kn', keys=['knight', 'bulwark', 'ironwarden'], branches=['thorns', 'seism', 'lancer'], weapon='spear',
                   ults=['basic', 'thornmail', 'taunt', 'thornM', 'earthquake', 'heavystep', 'seismM', 'ironhoof', 'gallop', 'chargeM']),
    'warlock': dict(pre='wl', keys=['warlock', 'calamity', 'hexmaster'], branches=['hex', 'wraith', 'bog'], weapon='talisman',
                    ults=['basic', 'curse', 'contagion', 'hexM', 'wraithbolt', 'grudge', 'wraithM', 'mire', 'fester', 'mireM']),
    'thief': dict(pre='th', keys=['rogue', 'phantomrogue', 'masterrogue'], branches=['hook', 'trap', 'loot'], weapon='throwing',
                  ults=['basic', 'hooksweep', 'backhook', 'hookM', 'beartrap', 'bait', 'trapM', 'coinshot', 'plunder', 'coinM']),
    'spellblade': dict(pre='sb', keys=['spellblade', 'spellbladelord', 'dualfiend'], branches=['mblade', 'enchant', 'gsword'], weapon='runeblade',
                       ults=['basic', 'sbwave', 'resonance', 'sbwaveM', 'enchslash', 'infuse', 'enchM', 'risesword', 'scar', 'riseM']),
    'engineer': dict(pre='en', keys=['engineer', 'mastermech', 'artificer'], branches=['turret', 'bomb', 'wing'], weapon='gun',
                     ults=['basic', 'mgturret', 'ammo', 'turretM', 'grenade', 'mine', 'bombM', 'drone', 'formation', 'droneM']),
    'chrono': dict(pre='ch', keys=['chrono', 'chronomentor', 'timekeeper'], branches=['stasis', 'accel', 'rift'], weapon='tome',
                   ults=['basic', 'stopfield', 'stillness', 'stasisM', 'timebolt', 'quicken', 'accelM', 'riftgate', 'gravity', 'riftM']),
}


def main(cid):
    c, missing = CLS[cid], []
    for base in c['keys']:
        for g in ('', 'f'):
            key = base + g
            for anim, n in FRAMES.items():
                src = os.path.join(ROOT, 'art_source', '%s_%s_%s' % (c['pre'], key, anim), 'sheet.png')
                if not os.path.exists(src):
                    missing.append('%s %s' % (key, anim)); continue
                r = subprocess.run([sys.executable, '-I', os.path.join(ROOT, 'tools', 'slice_frames.py'), src, str(n), '0', os.path.join(A, '%sb_%s.png' % (key, anim))], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
                if r.returncode:
                    missing.append('%s %s（切圖失敗）' % (key, anim))
            src = os.path.join(ROOT, 'art_source', '%s_%s_portrait' % (c['pre'], key), 'portrait.png')
            if os.path.exists(src):
                Image.open(src).convert('RGBA').resize((256, 256), Image.LANCZOS).save(os.path.join(A, 'portrait_%s.png' % key))
            else:
                missing.append('%s portrait' % key)
    for line in io.open(os.path.join(ROOT, 'art_source', 'allclass_groups.txt'), encoding='utf-8').read().split('\n'):
        p = line.split()
        if not p or not p[0].startswith(c['pre'] + '_'):
            continue
        src = os.path.join(ROOT, 'art_source', p[0], 'sheet.png')
        if not os.path.exists(src):
            missing.append(p[0]); continue
        r = subprocess.run([sys.executable, '-I', os.path.join(ROOT, 'tools', 'slice_icons.py'), src, p[1], p[2], A] + p[4:], env=dict(os.environ, SLICE_SIZE=p[3]), stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if r.returncode:
            missing.append('%s（切圖失敗）' % p[0])
    # 換成遊戲用的檔名
    for bi, br in enumerate(c['branches']):
        for node in ['specA', 'specB', 'expand', 'affinity', 'specA2', 'haste', 'headstart', 'bmastery', 'specB2', 'aid', 'psv']:
            f = os.path.join(A, 'tal_%s%d_%s.png' % (cid, bi, node))
            if os.path.exists(f):
                shutil.copyfile(f, os.path.join(A, 'tal_%s_%s.png' % (br, node)))
    for i, sid in enumerate(c['ults']):
        f = os.path.join(A, 'ultup_%s_%d.png' % (cid, i))
        if os.path.exists(f):
            shutil.copyfile(f, os.path.join(A, 'ultup_basic_%s.png' % c['weapon'] if sid == 'basic' else 'ultup_%s.png' % sid))
    spare = os.path.join(A, 'equip_%s_spare.png' % {'bladesaint': 'void_katana', 'chrono': 'epoch_tome', 'berserker': 'rift_axe', 'necro': 'nether_scythe', 'paladin': 'dawn_hammer', 'monk': 'vajra_knuckle', 'knight': 'bastion_lance', 'warlock': 'doom_talisman', 'thief': 'star_hook', 'engineer': 'astral_gun', 'spellblade': 'abyss_runeblade'}[cid])
    if os.path.exists(spare):
        os.remove(spare)
    print('missing:', ', '.join(missing) if missing else 'none')


main(sys.argv[1])

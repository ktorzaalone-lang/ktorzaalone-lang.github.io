# Alonek27 Football — génération de personnages variés avec MPFB (MakeHuman, assets CC0/CC-BY) + rig Mixamo, export GLB
import bpy, os, json, traceback, time
LOG = '/Users/mac-01/Downloads/Alonek27 Football/arenes/persos_log.txt'
OUT = '/Users/mac-01/Downloads/Alonek27 Football/arenes/persos'
UD = '/Users/mac-01/Library/Application Support/Blender/5.3/extensions/.user/blender_org/mpfb/data'
os.makedirs(OUT, exist_ok=True)
log = []
def L(*a): log.append(' '.join(str(x) for x in a)); open(LOG, 'w').write('\n'.join(log))
from bl_ext.blender_org.mpfb.services.humanservice import HumanService as H
from bl_ext.blender_org.mpfb.services.targetservice import TargetService as TS
def asset(kind, name, ext='mhclo'):
    p = os.path.join(UD, kind, name, name + '.' + ext)
    if not os.path.exists(p):
        d = os.path.join(UD, kind, name)
        if os.path.isdir(d):
            for f in os.listdir(d):
                if f.endswith('.' + ext): return os.path.join(d, f)
    return p
SPECS = json.load(open(os.path.join(OUT, 'specs.json')))
ONLY = os.environ.get('PERSO_ONLY')
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.armatures, bpy.data.node_groups):
        for b in list(coll):
            if b.users == 0: coll.remove(b)
def build(S):
    clear(); t0 = time.time()
    m = TS.get_default_macro_info_dict()
    for k, v in S['macro'].items():
        if k == 'race': m['race'].update(v)
        else: m[k] = v
    bm = H.create_human(macro_detail_dict=m, feet_on_ground=True, scale=0.1)
    L(S['id'], 'human ok', bm.name, len(bm.data.vertices))
    rig = H.add_builtin_rig(bm, 'mixamo'); rig = rig or bm.parent; L('rig', rig and rig.name)
    H.set_character_skin(asset('skins', S['skin'], 'mhmat'), bm, skin_type='MAKESKIN')
    for kind, name, typ in [('eyes', 'low-poly', 'Eyes'), ('eyebrows', S.get('brows', 'eyebrow001'), 'Eyebrows'), ('eyelashes', 'eyelashes04', 'Eyelashes'), ('hair', S.get('hair'), 'Hair')] + [('clothes', c, 'Clothes') for c in S['clothes']]:
        if not name: continue
        p = asset(kind, name)
        if not os.path.exists(p): L('  MANQUE', kind, name, p); continue
        try: H.add_mhclo_asset(p, bm, asset_type=typ, subdiv_levels=0, material_type='MAKESKIN'); L('  +', kind, name)
        except Exception as e: L('  ERR', kind, name, repr(e))
    for img in bpy.data.images:
        try:
            mx = 1024 if any(k in img.name.lower() for k in ('young_', 'middleage_', 'old_', 'callharvey', 'toigo_light', 'lightskinned', 'darkskinned', 'skin')) else 256 if 'eye' in img.name.lower() else 512
            if img.size[0] > mx: img.scale(mx, mx * img.size[1] // max(1, img.size[0]))
        except Exception as e: L('img', img.name, repr(e))
    bpy.ops.object.select_all(action='DESELECT')
    rig.select_set(True)
    for o in rig.children_recursive: o.select_set(True)
    bpy.context.view_layer.objects.active = rig
    f = os.path.join(OUT, S['id'] + '.glb')
    bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, export_apply=True, export_animations=False, export_image_format='JPEG', export_jpeg_quality=82, export_morph=False)
    L('EXPORT', f, os.path.getsize(f) // 1024, 'KB', round(time.time() - t0, 1), 's')
try:
    L('start'); 
    for S in SPECS:
        if ONLY and S['id'] != ONLY: continue
        try: build(S)
        except Exception: L('FAIL', S['id'], traceback.format_exc())
    L('DONE')
except Exception:
    L(traceback.format_exc())

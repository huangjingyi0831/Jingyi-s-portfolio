import bpy
from mathutils import Vector

bpy.ops.wm.open_mainfile(filepath='/Users/huangjingyi/Library/Containers/com.tencent.xinWeChat/Data/Documents/xwechat_files/wxid_4ut2cimamha012_c8b0/msg/file/2026-11/果.blend')
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
print('ROLE_MESHES', [(o.name, tuple(o.dimensions)) for o in meshes])
bpy.ops.object.select_all(action='DESELECT')
for o in meshes:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath='/Users/huangjingyi/Documents/ChatGPT/across rca/sites/memory-islands-game/public/assets/models/role-pinecone.glb', export_format='GLB', use_selection=True, export_cameras=False, export_lights=False, export_apply=True)

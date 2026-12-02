import bpy
import json

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath="/Users/huangjingyi/Documents/ChatGPT/across rca/sites/memory-islands-game/public/assets/models/memory-islands-world.glb")
large = []
for obj in bpy.context.scene.objects:
    if obj.type != "MESH":
        continue
    if max(obj.dimensions) < 45:
        continue
    large.append({
        "name": obj.name,
        "dimensions": [round(value, 2) for value in obj.dimensions],
        "materials": [slot.material.name if slot.material else None for slot in obj.material_slots],
    })
print("MEMORY_ISLANDS_LARGE_MESHES=" + json.dumps(large, ensure_ascii=False))

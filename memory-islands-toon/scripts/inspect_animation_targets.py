import bpy
import json

names = [obj.name for obj in bpy.context.scene.objects]
targets = {
    "dandelion": [name for name in names if "dandel" in name.lower() or "蒲公英" in name],
    "grass": [name for name in names if "grass" in name.lower() or "reed" in name.lower()],
}
print("MEMORY_ISLANDS_ANIMATION_TARGETS=" + json.dumps(targets, ensure_ascii=False))

import bpy
import json

scene = bpy.context.scene
payload = {
    "file": bpy.data.filepath,
    "objects": [
        {
            "name": obj.name,
            "type": obj.type,
            "location": [round(v, 4) for v in obj.location],
            "dimensions": [round(v, 4) for v in obj.dimensions],
            "parent": obj.parent.name if obj.parent else None,
        }
        for obj in scene.objects
    ],
    "collections": [collection.name for collection in bpy.data.collections],
    "materials": [material.name for material in bpy.data.materials],
    "images": [image.name for image in bpy.data.images],
}
print("MEMORY_ISLANDS_INSPECT=" + json.dumps(payload, ensure_ascii=False))

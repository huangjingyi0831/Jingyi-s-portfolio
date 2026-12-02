import bpy
import json
import re

patterns = re.compile(
    r"island|spring|summer|autumn|winter|central|lighthouse|bell|chime|dandelion|basin|yak|"
    r"bicycle|bottle|star|shell|sandwich|squirrel|mushroom|snail|mistletoe|snowman|"
    r"scarf|glove|mitten|dog|stone|pinecone|snowflake",
    re.IGNORECASE,
)

objects = []
for obj in bpy.context.scene.objects:
    if patterns.search(obj.name):
        objects.append({
            "name": obj.name,
            "type": obj.type,
            "location": [round(v, 3) for v in obj.location],
        })

summary = {
    "file": bpy.data.filepath,
    "object_count": len(bpy.context.scene.objects),
    "mesh_count": sum(1 for obj in bpy.context.scene.objects if obj.type == "MESH"),
    "collections": {
        collection.name: len(collection.objects)
        for collection in bpy.data.collections
    },
    "matching_objects": objects,
}
print("MEMORY_ISLANDS_SUMMARY=" + json.dumps(summary, ensure_ascii=False))

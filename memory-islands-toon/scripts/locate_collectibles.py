import bpy
import json
import re
from mathutils import Vector

groups = {
    "spring_wind_chime": r"^(Chime_|Wind_Chime)",
    "spring_wood_bell": r"^(Frame_|Wooden_Bell)",
    "spring_dandelion": r"^Dandelion_",
    "spring_basin": r"^Basin_",
    "spring_yak": r"yak|ploygon176",
    "summer_bicycle": r"Bicycle",
    "summer_bottle": r"Bottle|Drift",
    "summer_starfish": r"Starfish|seastar",
    "summer_shell": r"^Shell \d|seashell",
    "autumn_sandwich": r"Bread|Cheese|Lettuce|Tomato|Sandwich",
    "autumn_squirrel": r"squirrel|ploygon82",
    "autumn_mushroom": r"^Mushroom",
    "autumn_snail": r"^Snail_",
    "winter_mistletoe": r"^Mistletoe_",
    "winter_snowman": r"Snowman|Snow_Man",
    "winter_dead_tree": r"Dead|Bare|枯树",
    "winter_scarf": r"^Scarf_",
}

def world_bounds(obj):
    if obj.type not in {"MESH", "CURVE", "FONT", "SURFACE", "META"}:
        return []
    return [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]

result = {}
for key, pattern in groups.items():
    regex = re.compile(pattern, re.IGNORECASE)
    objects = [obj for obj in bpy.context.scene.objects if regex.search(obj.name)]
    points = [point for obj in objects for point in world_bounds(obj)]
    if not points:
        result[key] = {"count": 0, "names": []}
        continue
    mins = [min(point[i] for point in points) for i in range(3)]
    maxs = [max(point[i] for point in points) for i in range(3)]
    result[key] = {
        "count": len(objects),
        "center": [round((mins[i] + maxs[i]) / 2, 3) for i in range(3)],
        "size": [round(maxs[i] - mins[i], 3) for i in range(3)],
        "names": [obj.name for obj in objects[:8]],
    }

print("MEMORY_ISLANDS_LOCATIONS=" + json.dumps(result, ensure_ascii=False))

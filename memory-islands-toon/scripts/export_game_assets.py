import bpy
import os
from mathutils import Vector

ROOT = "/Users/huangjingyi/Documents/ChatGPT/across rca/sites/memory-islands-game"
SOURCE = "/Users/huangjingyi/Documents/rca/across rca/model"
REPAIRED_WORLD = "/Users/huangjingyi/Desktop/岛屿文件.blend"
OUT = os.path.join(ROOT, "public", "assets", "models")
MITTEN = "/Users/huangjingyi/Documents/ChatGPT/across rca/assets/props/lowpoly-winter-mitten-v1.glb"
ENVIRONMENT = os.path.join(ROOT, "public", "assets", "environment")
os.makedirs(OUT, exist_ok=True)
os.makedirs(ENVIRONMENT, exist_ok=True)


def export_glb(path, selected=False):
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=selected,
        export_cameras=False,
        export_lights=False,
        export_extras=True,
        export_yup=True,
        export_apply=True,
    )


def add_marker(item_id, x, y, z=1.15):
    marker = bpy.data.objects.new(f"COLLECTIBLE_{item_id}", None)
    marker.location = (x, y, z)
    marker.empty_display_type = "SPHERE"
    marker.empty_display_size = 0.35
    marker["memory_item"] = item_id
    bpy.context.scene.collection.objects.link(marker)


def assign_animal_material(object_name, material_name, color, roughness=0.88):
    obj = bpy.data.objects.get(object_name)
    if not obj or obj.type != "MESH":
        return
    material = bpy.data.materials.get(material_name) or bpy.data.materials.new(material_name)
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    principled = material.node_tree.nodes.get("Principled BSDF")
    if principled:
        principled.inputs["Base Color"].default_value = (*color, 1.0)
        principled.inputs["Roughness"].default_value = roughness
    obj.data.materials.clear()
    obj.data.materials.append(material)


# Export the repaired complete five-island world and add only the still-missing mitten.
# All authored materials, packed animal textures, water and environmental assets are
# kept exactly as supplied by the scene.
bpy.ops.wm.open_mainfile(filepath=REPAIRED_WORLD)
for obj in list(bpy.context.scene.objects):
    if obj.type in {"CAMERA", "LIGHT"}:
        bpy.data.objects.remove(obj, do_unlink=True)

# Extract the exact packed environment selected by the source World's active
# node links. In 岛屿文件.blend this is skybox-alien.png.
sky = bpy.data.images.get("skybox-alien.png")
if sky:
    sky.filepath_raw = os.path.join(ENVIRONMENT, "skybox-alien.png")
    sky.file_format = "PNG"
    sky.save()

bpy.ops.import_scene.gltf(filepath=MITTEN)
imported = list(bpy.context.selected_objects)
for obj in imported:
    obj.scale *= 0.25
    obj.location.x += 25.2
    obj.location.y += -2.6
    obj.location.z += 1.32
    obj.name = "Mitten_Collectible"
    obj["memory_item"] = "winter_mitten"

markers = {
    "spring_chime": (-6.44, 23.35, 2.4),
    "spring_bell": (2.24, 24.31, 1.3),
    "spring_dandelion": (-1.42, 21.10, 1.3),
    "spring_basin": (7.71, 22.61, 1.4),
    "spring_yak": (-2.41, 23.34, 1.4),
    "summer_bicycle": (-20.97, 4.75, 1.3),
    "summer_bottle": (-22.59, -0.69, 1.1),
    "summer_starfish": (-22.39, -5.10, 1.0),
    "summer_shell": (-23.46, -4.54, 1.1),
    "autumn_sandwich": (1.08, -22.20, 1.2),
    "autumn_squirrel": (0.66, -21.69, 1.3),
    "autumn_mushroom": (-0.69, -22.37, 1.2),
    "autumn_snail": (-2.89, -25.05, 1.2),
    "winter_mistletoe": (15.47, 0.08, 1.3),
    "winter_snowman": (22.03, 3.62, 1.5),
    "winter_dead_tree": (20.93, -5.72, 1.1),
    "winter_scarf": (18.16, 3.33, 1.6),
    "winter_mitten": (25.20, -2.60, 1.4),
}
for item_id, coords in markers.items():
    add_marker(item_id, *coords)

for role, coords in {
    "spring": (0.0, 17.0, 1.3),
    "summer": (-17.0, 0.0, 1.3),
    "autumn": (0.0, -17.0, 1.3),
    "winter": (17.0, 0.0, 1.3),
    "centre": (0.0, 0.0, 1.3),
}.items():
    marker = bpy.data.objects.new(f"SPAWN_{role}", None)
    marker.location = coords
    marker["spawn"] = role
    bpy.context.scene.collection.objects.link(marker)

export_glb(os.path.join(OUT, "memory-islands-world.glb"))


# Export each selectable player form as its own centred asset.
bpy.ops.wm.open_mainfile(filepath=os.path.join(SOURCE, "四个岛屿对应角色.blend"))

def bounds_center(objects):
    points = []
    for obj in objects:
        if obj.type in {"MESH", "CURVE", "FONT", "SURFACE", "META"}:
            points.extend(obj.matrix_world @ Vector(corner) for corner in obj.bound_box)
    mins = [min(p[i] for p in points) for i in range(3)]
    maxs = [max(p[i] for p in points) for i in range(3)]
    return Vector(((mins[0] + maxs[0]) / 2, (mins[1] + maxs[1]) / 2, mins[2]))


def export_role(role, objects):
    bpy.ops.object.select_all(action="DESELECT")
    objects = [obj for obj in objects if obj.type not in {"CAMERA", "LIGHT"}]
    centre = bounds_center(objects)
    for obj in objects:
        obj.location -= centre
        obj.select_set(True)
        obj["player_role"] = role
    export_glb(os.path.join(OUT, f"role-{role}.glb"), selected=True)


export_role("stone", [obj for obj in bpy.context.scene.objects if obj.name.startswith("Cairn_")])
export_role("snowflake", list(bpy.data.collections["01_Snowflake"].all_objects))
export_role("pinecone", list(bpy.data.collections["02_Pinecone"].all_objects))
export_role("shell", list(bpy.data.collections["03_Scallop_Shell"].all_objects))

print("MEMORY_ISLANDS_EXPORT_COMPLETE=" + OUT)

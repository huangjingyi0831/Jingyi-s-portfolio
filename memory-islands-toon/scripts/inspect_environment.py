import bpy
import json

scene = bpy.context.scene
world = scene.world
world_data = {
    "name": world.name if world else None,
    "color": list(world.color) if world else None,
    "use_nodes": bool(world and world.use_nodes),
    "nodes": [],
}
if world and world.use_nodes:
    for node in world.node_tree.nodes:
        entry = {"name": node.name, "type": node.bl_idname}
        if node.bl_idname == "ShaderNodeBackground":
            entry["color"] = list(node.inputs["Color"].default_value)
            entry["strength"] = node.inputs["Strength"].default_value
        if node.bl_idname == "ShaderNodeTexEnvironment" and node.image:
            entry["image"] = node.image.name
            entry["filepath"] = node.image.filepath
        world_data["nodes"].append(entry)

objects = {}
for name in ["Ocean", "平面", "Spring River", "Memory Fountain Water", "Basin_Water.001", "ploygon176", "ploygon82", "ploygon144"]:
    obj = bpy.data.objects.get(name)
    if obj:
        objects[name] = {
            "type": obj.type,
            "location": list(obj.location),
            "materials": [slot.material.name if slot.material else None for slot in obj.material_slots],
            "visible_render": not obj.hide_render,
        }

materials = {}
for material in bpy.data.materials:
    if material.name != "材质" and not any(token in material.name.lower() for token in ["water", "ocean", "river", "sea", "lake", "ice"]):
        continue
    entry = {
        "diffuse_color": list(material.diffuse_color),
        "metallic": material.metallic,
        "roughness": material.roughness,
        "blend_method": material.surface_render_method if hasattr(material, "surface_render_method") else None,
        "nodes": [],
    }
    if material.use_nodes:
        for node in material.node_tree.nodes:
            node_entry = {"name": node.name, "type": node.bl_idname}
            if node.bl_idname == "ShaderNodeBsdfPrincipled":
                for input_name in ["Base Color", "Metallic", "Roughness", "IOR", "Alpha", "Transmission Weight"]:
                    socket = node.inputs.get(input_name)
                    if socket and not socket.is_linked:
                        value = socket.default_value
                        node_entry[input_name] = list(value) if hasattr(value, "__len__") else value
            if node.bl_idname == "ShaderNodeBsdfGlass":
                for input_name in ["Color", "Roughness", "IOR"]:
                    socket = node.inputs.get(input_name)
                    if socket and not socket.is_linked:
                        value = socket.default_value
                        node_entry[input_name] = list(value) if hasattr(value, "__len__") else value
            if node.bl_idname == "ShaderNodeTexImage" and node.image:
                node_entry["image"] = node.image.name
                node_entry["filepath"] = node.image.filepath
            entry["nodes"].append(node_entry)
    materials[material.name] = entry

water_objects = []
for obj in bpy.context.scene.objects:
    material_names = [slot.material.name for slot in obj.material_slots if slot.material]
    if any(name in materials for name in material_names):
        water_objects.append({"name": obj.name, "materials": material_names, "location": list(obj.location)})

print("MEMORY_ISLANDS_ENVIRONMENT=" + json.dumps({
    "world": world_data,
    "objects": objects,
    "materials": materials,
    "water_objects": water_objects,
    "render_engine": scene.render.engine,
    "view_transform": scene.view_settings.look,
}, ensure_ascii=False))

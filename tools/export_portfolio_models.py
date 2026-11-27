"""Run with Blender --background --factory-startup --python this_file.py.

Exports selected artwork and studio posters without saving the source .blend files.
"""
from pathlib import Path
import math
import bpy
from mathutils import Vector, Matrix

WORKSPACE = Path(__file__).resolve().parents[1]
SOURCE = Path('D:/blender work')
OUTPUT = WORKSPACE / 'blender-profile/assets'
OUTPUT.mkdir(parents=True, exist_ok=True)

SELECTIONS = [
    ('crystal breaker sword/crystal breaker sword.blend', 'crystal breaker aqua', 'crystal-breaker'),
    ('mecha wings/mecha wings.blend', 'wings', 'mecha-wings'),
]

for filename, object_name, slug in SELECTIONS:
    bpy.ops.wm.open_mainfile(filepath=str(SOURCE / filename))
    artwork = bpy.data.objects[object_name]
    # Use evaluated geometry, preserving modifiers and the original materials.
    depsgraph = bpy.context.evaluated_depsgraph_get()
    evaluated = artwork.evaluated_get(depsgraph)
    mesh = bpy.data.meshes.new_from_object(evaluated)
    mesh.transform(artwork.matrix_world)
    bounds = [v.co for v in mesh.vertices]
    low = Vector(tuple(min(v[i] for v in bounds) for i in range(3)))
    high = Vector(tuple(max(v[i] for v in bounds) for i in range(3)))
    center = (low + high) / 2
    size = max(high - low)
    mesh.transform(Matrix.Scale(4 / size, 4) @ Matrix.Translation(-center))
    selected = bpy.data.objects.new(slug, mesh)
    bpy.context.collection.objects.link(selected)
    for obj in list(bpy.context.scene.objects):
        if obj != selected:
            bpy.data.objects.remove(obj, do_unlink=True)
    selected.select_set(True)
    bpy.context.view_layer.objects.active = selected

    for material in mesh.materials:
        if not material or not material.use_nodes:
            continue
        for node in material.node_tree.nodes:
            if node.type == 'TEX_IMAGE' and node.image:
                path = Path(bpy.path.abspath(node.image.filepath))
                if not path.is_file():
                    raise FileNotFoundError(f'Missing texture: {path}')
                node.image.reload()

    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT / f'{slug}.glb'), export_format='GLB',
        use_selection=True, export_animations=False, export_cameras=False,
        export_lights=False, export_extras=False,
    )

    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 800
    scene.render.resolution_y = 800
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = str(OUTPUT / f'{slug}-poster.png')
    scene.render.film_transparent = False
    scene.world = bpy.data.worlds.new('Portfolio studio')
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get('Background')
    background.inputs['Color'].default_value = (0.085, 0.1, 0.14, 1)
    background.inputs['Strength'].default_value = 0.6

    def aim(obj, point=(0, 0, 0)):
        obj.rotation_euler = (Vector(point) - obj.location).to_track_quat('-Z', 'Y').to_euler()

    camera = bpy.data.objects.new('Portfolio camera', bpy.data.cameras.new('Portfolio camera'))
    scene.collection.objects.link(camera)
    camera.location = (3.1, -10, 2.3) if slug == 'crystal-breaker' else (3.4, -10, 2)
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = 5.2
    aim(camera)
    scene.camera = camera
    for name, location, energy, color in [
        ('Key', (-4, -5, 6), 900, (0.87, 0.93, 1)),
        ('Fill', (5, -2, 2), 650, (0.7, 0.8, 1)),
        ('Rim', (1, 4, 4), 1100, (1, 0.84, 0.65)),
    ]:
        light = bpy.data.lights.new(name, 'AREA')
        light.energy, light.color, light.shape, light.size = energy, color, 'DISK', 5
        obj = bpy.data.objects.new(name, light)
        scene.collection.objects.link(obj)
        obj.location = location
        aim(obj)
    bpy.ops.render.render(write_still=True)
    print(f'PORTFOLIO_EXPORTED: {slug}', flush=True)

// Explicit authored model families; never infer identity from nearby objects.
export const memoryFamilies = {
  spring_chime: /^Chime[ _]/,
  spring_bell: /^Frame[ _]/,
  spring_dandelion: /^Dandelion_(?:0_|2_|BaseLeaf|Puff|Stem)/,
  spring_basin: /^Basin_/,
  spring_yak: /^ploygon176$/,
  summer_bicycle: /^Blue Bicycle/,
  summer_bottle: /^(Drift Bottle|Bottle Neck)$/,
  summer_starfish: /^seastar-dead-b$/,
  summer_shell: /^seashell-giant-open$/,
  autumn_sandwich: /^(Bread|Cheese|Lettuce|Tomato)/,
  autumn_squirrel: /^ploygon82$/,
  autumn_mushroom: /^Mushroom 00 /,
  autumn_snail: /^Snail[ _]/,
  winter_mistletoe: /^Mistletoe (?:Berry|LeafL|LeafR|Stem).*001$/,
  winter_snowman: /^Snowman$/,
  winter_dead_tree: /^tree-birch-silver-part-log-pile-a$/,
  winter_scarf: /^Scarf /,
  winter_mitten: /^Mitten Collectible/,
};

export function memoryParts(world, id) {
  const result=[];
  const pattern=memoryFamilies[id];
  world.traverse(object=>{
    if(!object.isMesh || !object.visible)return;
    let node=object;
    while(node && node!==world){
      if(pattern.test(node.name)){result.push(object);break;}
      node=node.parent;
    }
  });
  return result;
}

// The authored dandelion family repeats across the meadow. A portrait shows
// one complete local cluster, rather than shrinking the entire meadow to fit.
export function portraitParts(parts) {
  const puff = parts.find(object => /^Dandelion_Puff/.test(object.name));
  if (!puff) return parts;
  puff.updateWorldMatrix(true,false);
  const anchor=puff.matrixWorld.elements;
  return parts.filter(object=>{
    object.updateWorldMatrix(true,false);
    const position=object.matrixWorld.elements;
    return Math.hypot(position[12]-anchor[12],position[14]-anchor[14]) < 1;
  });
}

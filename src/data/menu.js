const drinkExtras = [
  { id: 'vegetal', name: 'Leche vegetal', price: 10 },
  { id: 'shot', name: 'Shot de espresso', price: 20 },
  { id: 'cream', name: 'Crema batida', price: 10 },
  { id: 'chips', name: 'Chispas de chocolate', price: 15 },
  { id: 'icecream', name: 'Nieve de vainilla', price: 25 },
  { id: 'mini-muffin', name: 'Mini muffin', price: 10 },
]

const flavorExtras = [
  { id: 'caramelo', name: 'Saborizante caramelo', price: 12 },
  { id: 'vainilla', name: 'Saborizante vainilla', price: 12 },
  { id: 'chocolate', name: 'Saborizante chocolate oscuro/blanco', price: 12 },
  { id: 'avellana', name: 'Saborizante avellana', price: 12 },
  { id: 'coco', name: 'Saborizante coco', price: 12 },
]

const latteVariants = (hot = 70, cold16 = 70, cold20 = 75, frappe = 85) => [
  { id: 'hot16', label: 'Caliente · 16 oz', price: hot },
  { id: 'cold16', label: 'Frío · 16 oz', price: cold16 },
  { id: 'cold20', label: 'Frío · 20 oz', price: cold20 },
  { id: 'frappe16', label: 'Frappé · 16 oz', price: frappe },
  { id: 'frappe20', label: 'Frappé · 20 oz', price: frappe + 10 },
]

export const categories = [
  { id: 'featured', label: 'Favoritos' },
  { id: 'filtered', label: 'Filtrados' },
  { id: 'espresso', label: 'Espresso bar' },
  { id: 'classic', label: 'Clásicos' },
  { id: 'latte', label: 'Latte bar' },
  { id: 'matcha', label: 'Matcha' },
  { id: 'other', label: 'Sin café' },
  { id: 'frappe', label: 'Frappés' },
  { id: 'affogato', label: 'Affogatos' },
  { id: 'food', label: 'Alimentos' },
]

export const menu = [
  ...['Aeropress','Chemex','V-60','Origami','Kalita','Prensa francesa'].map((name, i) => ({
    id: `filter-${i}`,
    category: 'filtered', name, description: 'Método de extracción preparado al momento.',
    variants: [{id:'hot',label:'Caliente',price:70},{id:'cold',label:'Frío',price:75}],
    extras: [{id:'special-grain',name:'Grano especial',price:12}],
  })),
  { id:'espresso', category:'espresso', name:'Espresso', variants:[{id:'one',label:'Tradicional',price:40}] },
  { id:'macchiato', category:'espresso', name:'Macchiato', variants:[{id:'one',label:'Tradicional',price:45}] },
  { id:'cortado', category:'espresso', name:'Cortado', variants:[{id:'one',label:'Tradicional',price:55}] },
  { id:'flat-white', category:'espresso', name:'Flat white', variants:[{id:'one',label:'Tradicional',price:55}] },
  { id:'capuccino', category:'espresso', name:'Capuccino', variants:[{id:'one',label:'Tradicional',price:55}], extras: drinkExtras },
  { id:'espresso-tonic', category:'espresso', name:'Espresso tonic', variants:[{id:'16',label:'16 oz',price:80}] },
  { id:'verano-brew', category:'espresso', name:'Verano Brew', variants:[{id:'16',label:'16 oz',price:85}] },

  { id:'americano', category:'classic', name:'Americano', description:'Caliente o a las rocas.', variants:[{id:'16',label:'16 oz',price:55},{id:'20',label:'20 oz',price:65}] },
  { id:'americano-miel-limon', category:'classic', name:'Americano con miel limón', description:'A las rocas.', variants:[{id:'16',label:'16 oz',price:55},{id:'20',label:'20 oz',price:65}] },
  { id:'americano-arandano', category:'classic', name:'Americano arándano', description:'A las rocas.', variants:[{id:'16',label:'16 oz',price:55},{id:'20',label:'20 oz',price:65}] },
  { id:'cold-brew-latte', category:'classic', featured:true, name:'Cold brew latte', variants:[{id:'16',label:'16 oz',price:70},{id:'20',label:'20 oz',price:80}], extras:[...flavorExtras, ...drinkExtras] },
  { id:'cold-brew', category:'classic', featured:true, name:'Cold brew', description:'Botella · 350 ml', variants:[{id:'350',label:'350 ml',price:90}] },

  ...['Latte','Caramel latte','Vainilla latte','Moka latte','Moka blanco latte','Avellana latte','Coco latte'].map((name,i)=>({
    id:`latte-${i}`, category:'latte', featured:i<2, name, variants:latteVariants(), extras:[...drinkExtras,...flavorExtras],
  })),
  { id:'chai-sucio', category:'latte', name:'Chai sucio', variants:latteVariants(80,90,95,100), extras:drinkExtras },
  { id:'spanish-latte', category:'latte', featured:true, name:'Spanish latte', description:'Espresso, leche condensada y vainilla.', variants:[{id:'hot16',label:'Caliente · 16 oz',price:75},{id:'cold16',label:'Frío · 16 oz',price:75},{id:'cold20',label:'Frío · 20 oz',price:80}], extras:drinkExtras },

  { id:'matcha', category:'matcha', featured:true, name:'Matcha', variants:latteVariants(80,85,90,95), extras:drinkExtras },
  { id:'matcha-latte', category:'matcha', featured:true, name:'Matcha latte', description:'Puedes agregar saborizante +$12.', variants:latteVariants(80,85,90,95), extras:[...drinkExtras,...flavorExtras] },
  { id:'matcha-caramelo', category:'matcha', name:'Matcha caramelo salado', variants:latteVariants(85,90,95,100), extras:drinkExtras },

  { id:'chai', category:'other', name:'Chai', variants:latteVariants(80,90,95,100), extras:drinkExtras },
  { id:'taro', category:'other', name:'Taro', variants:latteVariants(80,90,95,100), extras:drinkExtras },
  { id:'taro-coco', category:'other', name:'Taro coco', variants:latteVariants(85,95,100,100), extras:drinkExtras },

  ...['Oreo','Chokis','Mazapán'].map((name,i)=>({ id:`frappe-${i}`, category:'frappe', name, description:'Coronado con un mini muffin.', variants:[{id:'16',label:'16 oz',price:95},{id:'20',label:'20 oz',price:105}], extras:drinkExtras })),

  { id:'affogato', category:'affogato', name:'Affogato', description:'Nieve + espresso.', variants:[{id:'one',label:'Porción',price:85}] },
  { id:'matcha-affogato', category:'affogato', name:'Matcha affogato', description:'Nieve + matcha caliente.', variants:[{id:'one',label:'Porción',price:85}] },
  { id:'taro-affogato', category:'affogato', name:'Taro affogato', description:'Nieve + taro caliente.', variants:[{id:'one',label:'Porción',price:85}] },
  { id:'chai-affogato', category:'affogato', name:'Chai affogato', description:'Nieve + chai caliente.', variants:[{id:'one',label:'Porción',price:85}] },

  { id:'baguette-ham', category:'food', name:'Baguette de jamón', description:'Incluye papas y aderezo.', variants:[{id:'one',label:'Porción',price:95}] },
  { id:'baguette-chicken', category:'food', featured:true, name:'Baguette de pollo', description:'Incluye papas y aderezo.', variants:[{id:'one',label:'Porción',price:140}] },
  { id:'chilaquiles', category:'food', name:'Chilaquiles verdes o rojos', description:'Incluye aguacate, queso, cebolla y crema.', variants:[{id:'base',label:'Sin proteína',price:100},{id:'egg',label:'Con huevo',price:140},{id:'chicken',label:'Con pollo',price:140}] },
]

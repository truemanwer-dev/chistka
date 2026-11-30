// Єдине джерело тарифів. Ціни надані компанією, у гривнях.
export const TARIFFS = [
  {id:'once', label:'Разово', visits:1, prices:[1750,2200,2450,3000]},
  {id:'twice', label:'2 рази на місяць', visits:2, prices:[4050,4850,5250,6200]},
  {id:'four', label:'4 рази на місяць', visits:4, prices:[7100,8600,9450,11300]},
  {id:'custom', label:'Індивідуально', visits:null, prices:[]},
];
export const EXTRAS = [
  {id:'fridge', name:'Холодильник усередині (з продуктами)', unit:'шт.', price:500},
  {id:'fridgeEmpty', name:'Холодильник усередині (без продуктів)', unit:'шт.', price:250},
  {id:'oven', name:'Духовка всередині', unit:'шт.', price:500},
  {id:'microwave', name:'Мікрохвильовка всередині', unit:'шт.', price:300},
  {id:'balcony', name:'Балкон (маленький)', unit:'шт.', price:250},
  {id:'loggia', name:'Балкон (лоджія)', unit:'шт.', price:500},
  {id:'wardrobe', name:'Гардероб', unit:'шт.', price:200},
  {id:'cabinets', name:'Шафки всередині', unit:'год.', price:300},
  {id:'windows', name:'Миття вікон (130 × 140 см)', unit:'вікно', price:250},
  {id:'dishes', name:'Миття посуду', unit:'год.', price:300},
  {id:'ironing', name:'Прасування', unit:'год.', price:300},
  {id:'upholstery', name:'Хімчистка м’яких меблів', unit:'виріб', price:null},
];
export const EXTRA_BATH_PRICE = 500;
export const money = value => `${new Intl.NumberFormat('uk-UA').format(value)} грн`;
export function calculateQuote(calc) {
  const plan = TARIFFS.find(t => t.label === calc.frequency) || TARIFFS[0];
  const base = plan.prices[calc.rooms - 1] ?? null;
  const subscription = plan.visits === 2 || plan.visits === 4;
  const additionalBaths = Math.max(0, calc.baths - 1);
  const lines = EXTRAS.filter(x => (calc.extras[x.id] || 0) > 0).map(x => ({...x, quantity:calc.extras[x.id], subtotal:x.price === null ? null : x.price * calc.extras[x.id]}));
  if(additionalBaths) lines.unshift({id:'additionalBath',name:'Додатковий санвузол',unit:'шт.',price:EXTRA_BATH_PRICE,quantity:additionalBaths,subtotal:additionalBaths*EXTRA_BATH_PRICE});
  const extrasTotal = lines.reduce((sum,x)=>sum+(x.subtotal ?? 0),0);
  const unpriced = lines.some(x=>x.subtotal===null);
  const needsAgreement = base === null || unpriced || (subscription && lines.length>0);
  // Для підписки не списуємо 3 включені послуги і не множимо доплати без погоджених правил.
  const total = needsAgreement ? null : base + extrasTotal;
  // Попередній підсумок: базовий тариф + вибрані роботи за одне виконання, до врахування пакета.
  const estimatedTotal = base === null ? null : base + extrasTotal;
  return {plan,base,subscription,additionalBaths,lines,extrasTotal,unpriced,needsAgreement,total,estimatedTotal};
}

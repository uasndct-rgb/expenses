// The demo: the whole app with invented expenses, for anyone with the link (…/?demo or …/demo/).
// Nothing is signed in, sent or kept: the data live in the memory of the page and start anew with every opening.
// Loaded only there, after the app itself; it shares its names and replaces what needs an account, a server or the AI.
{
const en=LANG==='en',T=(uk,eng)=>en?eng:uk;
const DAY=864e5,today=todayStr(),back=n=>new Date(Date.parse(today)-n*DAY).toISOString().slice(0,10);
// One and the same history for everybody on the same day.
let seed=11;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},from=(a,b)=>a+(b-a)*rnd(),one=l=>l[Math.floor(rnd()*l.length)];
const RATE={EUR:1,USD:1.09,PLN:4.27,GBP:.84,JPY:163,UAH:48.2};
// key: name, icon, colour, what is bought
const C={
  home:[T('Дім','Home'),'Home 2','#5856d6',[T('Оренда квартири','Rent')]],
  food:[T('Продукти','Groceries'),'Cart Large 2','#28b84f',[T('Овочевий ринок','Vegetable market'),T('Супермаркет','Supermarket'),T('Пекарня на розі','Corner bakery'),T('Сир і хліб','Cheese and bread'),T('Фермерська крамниця','Farm shop')]],
  coffee:[T('Кава','Coffee'),'Cup Hot','#b0733d',[T('Капучино','Cappuccino'),T('Фільтр і круасан','Filter and a croissant'),T('Флет вайт','Flat white'),T('Кава з собою','Coffee to go')]],
  out:[T('Ресторани','Eating out'),'Chef Hat','#ff8a1f',[T('Рамен','Ramen'),T('Піца з друзями','Pizza with friends'),T('Вечеря в бістро','Bistro dinner'),T('Обід','Lunch'),T('Суші','Sushi')]],
  move:[T('Транспорт','Transport'),'Bus','#1ba7e0',[T('Таксі','Taxi'),T('Метро','Metro'),T('Прокат велосипеда','Bike rental')]],
  trip:[T('Подорожі','Travel'),'Suitcase Tag','#0e93a8',[T('Квитки на потяг','Train tickets')]],
  health:[T('Здоровʼя','Health'),'Pill','#ef5f67',[T('Аптека','Pharmacy'),T('Стоматолог','Dentist')]],
  wear:[T('Одяг','Clothes'),'T-shirt','#7b74f0',[T('Зимова куртка','Winter jacket'),T('Кросівки','Sneakers'),T('Светр','Jumper')]],
  house:[T('Побут','Household'),'Broom','#7ab83a',[T('Лампа для столу','Desk lamp'),T('Засоби для дому','Cleaning supplies')]],
  fun:[T('Кіно й музика','Films and music'),'Clapperboard Play','#a94be0',[T('Кіно, 2 квитки','Cinema, 2 tickets'),T('Концерт','Concert')]],
  gift:[T('Подарунки','Gifts'),'Gift','#e0408f',[T('Подарунок мамі','A present for mum'),T('Квіти','Flowers')]],
  subs:[T('Підписки','Subscriptions'),'Cloud','#12b0a6',[T('Музика','Music')]]
};
const docs=new Map(),path='data/users/demo/';let count=0;
const put=(date,k,amount,cur='EUR',note=one(C[k][3]),more={})=>{
  if(date>today)return;
  docs.set(path+'d'+String(++count).padStart(4,'0'),{type:'exp',amount:cur==='JPY'?Math.round(amount/10)*10:Math.round(amount*100)/100,cur,date,wallet:'',cat:C[k][0],note,memo:'',parts:[],r:RATE[cur],usd:RATE.USD,...more});
};
// Eight months: rent, everyday things, three trips with their own currencies.
const now=today.slice(0,7),HAND=back(4);
[[.95],[1.08,'PLN'],[1.02],[1.24,'GBP'],[.92],[1],[1.12,'JPY'],[1.05]].forEach(([k,trip],n)=>{
  const m=addMonths(now,n-7),[y,mm]=m.split('-').map(Number),last=new Date(y,mm,0).getDate(),on=d=>m+'-'+String(d).padStart(2,'0');
  put(on(1),'home',780,'EUR');put(on(5),'subs',10.99,'USD');
  for(let d=1;d<=last;d++){
    const day=on(d),cur=trip&&d>=9&&d<=15?trip:'EUR',weekend=[0,5,6].includes(new Date(day+'T12:00').getDay()),q=e=>e*k*from(.72,1.3)*RATE[cur];if(day>=HAND)break;
    if(rnd()<.42)put(day,'food',q(21),cur);if(rnd()<.55)put(day,'coffee',q(3.6),cur);if(rnd()<(weekend?.34:.13))put(day,'out',q(29),cur);if(rnd()<.3)put(day,'move',q(7),cur);
  }
  for(const[c,e,p]of[['health',34,.7],['wear',88,.6],['house',31,.9],['fun',19,1],['gift',45,.45]]){const d=on(Math.round(from(2,24)));if(rnd()<p&&d<HAND)put(d,c,e*from(.8,1.25))}
  if(trip){put(on(8),'trip',148*k);put(on(10),'trip',176*RATE[trip],trip,T('Готель, 2 ночі','Hotel, 2 nights'))}
});
// A receipt with its list, and the last days by hand: they are what one sees first.
const thing=(uk,eng,price,k)=>({name:T(uk,eng),price,cat:C[k][0]});
const shop=[thing('Житній хліб','Rye bread',2.1,'food'),thing('Витриманий сир','Aged cheese',6.85,'food'),thing('Апельсини','Oranges',2.05,'food'),thing('Мелена кава','Ground coffee',5.4,'coffee'),thing('Засіб для посуду','Dish soap',3.2,'house'),thing('Ароматична свічка','Scented candle',7.8,'gift')];
put(back(4),'food',27.4,'EUR',T('Крамниця на розі','Corner shop'),{lines:shop,memo:billText(shop),parts:[{cat:C.gift[0],amount:7.8},{cat:C.coffee[0],amount:5.4},{cat:C.house[0],amount:3.2}]});
for(const[n,k,a,cur,uk,eng]of[[4,'coffee',3.9,'EUR','Флет вайт','Flat white'],[3,'out',31.5,'EUR','Рамен на двох','Ramen for two'],[3,'move',8.4,'EUR','Таксі','Taxi'],[2,'fun',22,'EUR','Кіно, 2 квитки','Cinema, 2 tickets'],[1,'food',18.75,'EUR','Овочевий ринок','Vegetable market'],[1,'coffee',3.6,'EUR','Капучино','Cappuccino'],[0,'move',2.4,'EUR','Метро','Metro'],[0,'gift',1240,'UAH','Квіти для мами','Flowers for mum'],[0,'coffee',5.8,'EUR','Фільтр і круасан','Filter and a croissant']])put(back(n),k,a,cur,T(uk,eng));
// The usual categories under names of the language, so that spoken words still find theirs.
const STD={home:'Home',food:'Groceries',coffee:'Coffee',out:'Eating out',move:'Transport',trip:'Travel',health:'Health',wear:'Clothing',house:'Housekeeping',fun:'Entertainment',gift:'Gifts',subs:'Digital'},alias=Object.fromEntries([...Object.entries(STD).map(([k,n])=>[n,C[k][0]]),['Other',T('Інше','Other')]].filter(([a,b])=>a!==b));
const names=Object.values(C),of=i=>Object.fromEntries(names.map(c=>[c[0],c[i]])),own=new Set(names.map(c=>c[0]));
docs.set(path+'lists/config/main',{ui:'',lang:T('uk','en'),theme:'dark',iconStyle:'bold',base:'EUR',budget:2200,budgetOk:2200,defCur:'EUR',cats:[...own,...(en?[]:['Інше'])],icons:of(1),hues:of(2),gone:CATS.map(c=>c.n).filter(c=>c!=='Other'&&!own.has(c)&&!alias[c]),alias,fixed:[C.home[0]],noCur:['THB'],
  limits:{[C.food[0]]:340,[C.coffee[0]]:60,[C.out[0]]:180,[C.move[0]]:70},rates:Object.fromEntries(Object.entries(RATE).slice(1)),
  presets:[{id:'a',name:'',cat:C.coffee[0],amount:3.6,cur:'EUR'},{id:'b',name:T('Метро','Metro'),cat:C.move[0],amount:2.4,cur:'EUR'},{id:'c',name:'',cat:C.food[0],amount:0,cur:'EUR'}],
  recurring:[{id:'r1',name:T('Оренда квартири','Rent'),amount:780,cur:'EUR',cat:C.home[0],parts:[],every:1,day:1,next:addMonths(now,1)+'-01',auto:true},{id:'r2',name:T('Музика','Music'),amount:10.99,cur:'USD',cat:C.subs[0],parts:[],every:1,day:5,next:addMonths(now,today.slice(8)>='05'?1:0)+'-05',auto:true}]});

// ----- what stands in for the server -----
const eyes=new Set(),tell=()=>{for(const f of[...eyes])f()},copy=v=>structuredClone(v),see=f=>{eyes.add(f);setTimeout(f);return()=>eyes.delete(f)};
db={
  batch:async list=>{for(const[p,v]of list)docs.set(p,copy(v));tell()},
  doc:p=>({set:async v=>{docs.set(p,copy(v));tell()},delete:async()=>{docs.delete(p);tell()},onSnapshot:ok=>see(()=>ok({id:p.split('/').pop(),exists:docs.has(p),data:()=>copy(docs.get(p))}))}),
  collection:p=>({onSnapshot:ok=>see(()=>ok({docs:[...docs].filter(([k])=>k.startsWith(p+'/')&&k.split('/').length===p.split('/').length+1).map(([k,v])=>({id:k.split('/').pop(),data:()=>copy(v)}))}))})
};

// ----- what stands in for the AI: one receipt, read the way a real one is -----
const pause=ms=>new Promise(ok=>setTimeout(ok,ms));
readReceipt=async(file,on)=>{
  const list=shop.map(x=>({t:x.name,p:x.price,c:x.cat})),stop=()=>{if(on.gone())throw Object.assign(new Error(L('закрито')),{stop:true})};
  await pause(1100);stop();on.head({total:27.4,currency:'EUR',date:today,store:T('Крамниця на розі','Corner shop'),category:C.food[0]});
  for(let n=1;n<=list.length;n++){await pause(230);stop();on.lines(list.slice(0,n))}
  return{list,fine:pause(900).then(()=>null),spent:{},mark(){}};
};
$('scan').onclick=()=>{scanFile(new File([],'receipt.jpg'));say(T('Це зразок чека: у демо камера не вмикається','This is a sample receipt: the demo does not use the camera'))};
window.APP_CHECK_KEY='';document.body.classList.add('demo');

// ----- what tells that this is a demo -----
// The licence of the icons asks to name their author where others see them.
const credit=()=>{const a=el('a',L('Іконки: Solar, 480 Design (CC BY 4.0)'),'credit');a.href='https://github.com/480-Design/Solar-Icon-Set';a.target='_blank';a.rel='noopener';return a};
const about=()=>T('Витрати вигадані. Усе, що додасте чи зміните, бачите лише ви, а після оновлення сторінки демо почнеться спочатку.','The expenses are invented. Whatever you add or change is seen only by you, and the demo starts over when the page is reloaded.');
waitCard=()=>add(el('section',null,'card catlist sumcard'),rowOf(mark('Star','#f5a300'),L('Демоверсія'),L('Дані вигадані, зміни бачите лише ви'),null,'',openMe));
openMe=()=>openPane({title:()=>L('Демоверсія'),view:()=>[add(el('div',null,'mehead'),face(),el('b',L('Витрати'))),el('div',about(),'foot_ mid_ muted copy'),btn(L('Почати спочатку'),()=>location.reload(),'wide'),credit()]});
$('me').onclick=()=>openMe();
Object.assign(EN,{'Демоверсія':'Demo','Дані вигадані, зміни бачите лише ви':'Invented data, only you see changes','Почати спочатку':'Start over','Інше':'Other'});
uid='demo';authState=true;setMe({displayName:T('Демо','Demo'),email:'',photoURL:''});watch();
}

const firebaseConfig = {
  apiKey: "AIzaSyDemo-CapKing-2025",
  authDomain: "capking-demo.firebaseapp.com",
  projectId: "capking-demo",
  storageBucket: "capking-demo.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

const STATUS_STEPS = ['Pending','Processing','Shipped','Delivered'];

let products = [
  {id:1,name:'A\'s World Series Grey Fitted',cat:'Premium Quality',price:3500,was:4500,badge:'BESTSELLER',stock:30,icon:'🎩',desc:'Oakland A\'s 1989 World Series edition. Premium grey fitted cap with embroidered logo and side patch. 59FIFTY construction for a sharp, structured look.'},
  {id:2,name:'A\'s World Series Black Fitted',cat:'Most Sales',price:3800,was:4800,badge:'NEW',stock:25,icon:'🎩',desc:'Bold black Oakland A\'s 1989 World Series fitted. Flat brim, structured 6-panel, premium cotton. An icon of street style.'},
  {id:3,name:'100% Icon Snapback — Black',cat:'Hot',price:2200,was:2800,badge:'HOT',stock:45,icon:'🧢',desc:'Clean 100% logo snapback in all-black. Adjustable snap closure, structured flat brim. The everyday street essential.'},
  {id:4,name:'New Era Blank Snapback',cat:'Most Sales',price:2500,was:null,badge:'NEW',stock:40,icon:'🧢',desc:'Sleek blank New Era snapback with flat brim. Premium polyester build, moisture-wicking sweatband. Ready to customize or rock as-is.'},
  {id:5,name:'Horns & Co Trucker — Brown',cat:'Hot',price:1800,was:2200,badge:'SALE',stock:60,icon:'⛑',desc:'Classic trucker-style cap with embroidered Horns & Co patch. Foam front panel, breathable mesh back. Perfect for outdoor adventures.'},
  {id:6,name:'All-Black Mesh Trucker',cat:'Premium Quality',price:1600,was:null,badge:null,stock:70,icon:'⛑',desc:'Clean all-black mesh trucker cap. Foam front panel, adjustable snap closure, retro foam crown. The go-to for casual and streetwear looks.'},
  {id:7,name:'Brown NY Suede Baseball Cap',cat:'Hot',price:2800,was:3500,badge:'TRENDING',stock:35,icon:'👒',desc:'Premium brown suede baseball cap with bold NY embroidery. Curved brim, adjustable closure. Rich texture that levels up any outfit.'},
  {id:8,name:'CapKing Classic Curved Brim',cat:'Most Sales',price:2100,was:2600,badge:null,stock:50,icon:'👒',desc:'Our signature curved-brim dad cap. Soft unstructured crown, pre-washed cotton, adjustable velcro strap. Comfort meets style every day.'},
  {id:9,name:'Premium Street Cap',cat:'Premium Quality',price:1900,was:null,badge:null,stock:55,icon:'🧢',desc:'Urban premium snapback with clean lines and bold silhouette. Cotton-poly blend, structured crown, adjustable snap closure.'},
];

let orders = [
  {id:'CK-1001',date:'2025-01-15',name:'Ahmed Raza',phone:'03001234567',addr:'Gulberg, Lahore',city:'Lahore',pay:'COD',items:[{name:'Classic Black Snapback',price:2200,qty:2}],total:4400,status:'Delivered',notes:''},
  {id:'CK-1002',date:'2025-01-17',name:'Sara Khan',phone:'03123456789',addr:'DHA Phase 5',city:'Karachi',pay:'EasyPaisa',items:[{name:'Vintage Fitted 59Fifty',price:3500,qty:1}],total:3500,status:'Shipped',notes:'Please call before delivery'},
  {id:'CK-1003',date:'2025-01-18',name:'Bilal Mahmood',phone:'03456789012',addr:'F-10, Islamabad',city:'Islamabad',pay:'COD',items:[{name:'Red Elite Snapback',price:2500,qty:1},{name:'Washed Dad Cap',price:1500,qty:2}],total:5500,status:'Processing',notes:''},
  {id:'CK-1004',date:'2025-01-19',name:'Fatima Zahra',phone:'03212345678',addr:'Satellite Town',city:'Rawalpindi',pay:'JazzCash',items:[{name:'Trucker Mesh Summer',price:1800,qty:3}],total:5400,status:'Pending',notes:'Gift wrap please'},
  {id:'CK-1005',date:'2025-01-20',name:'Usman Ali',phone:'03345678901',addr:'Model Town',city:'Lahore',pay:'COD',items:[{name:'Premium Bucket Hat',price:1900,qty:1}],total:1900,status:'Delivered',notes:''},
];

let ads = [
  {id:1,title:'Summer Sale — 30% Off!',sub:'All hot deals',badge:'HOT DEAL',link:'Hot',img:null},
  {id:2,title:'New Premium Quality Collection',sub:'Fresh arrivals just dropped',badge:'NEW IN',link:'Premium Quality',img:null},
];

let cart = [];
let currentProduct = null;
let nextProdId = 10;
let nextAdId = 3;
let nextOrderId = 1006;
let currentOrderFilter = 'all';
let currentOrderSearch = '';
let currentUser = null;
let isAdminUser = false;
let currentPage = 'home';
let currentProdImg = null;
let currentAdImg = null;

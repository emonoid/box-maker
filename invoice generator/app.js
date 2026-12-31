const $=id=>document.getElementById(id)
const paths={
shop:'M4 11v10h16V11 M3 8l2-5h14l2 5q0 6-6 2-3 4-6 0-6 4-6-2 M10 21v-6h4v6',
user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2q0-5 8-5t8 5v2',
paper:'M5 3h10l4 4v14H5z M9 11h6M9 15h6M14 3v5h5',
box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M8 4.5l9 5',
reset:'M3 12h18M12 3v18',plus:'M4 12h16M12 4v16',close:'M6 6l12 12M6 18L18 6',
upload:'M12 16V3M6 9l6-6 6 6M3 16v5h18v-5',
download:'M12 3v13M6 10l6 6 6-6M3 16v5h18v-5',
zoom:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6'}
const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const themes=[
['Evergreen','#12644e'],['Cobalt','#2652bb'],['Terracotta','#bd542e'],['Noir','#20232a'],['Lavender','#734fb0'],
['Ocean','#127785'],['Rose','#b73c62'],['Midnight','#162f51'],['Ochre','#996016'],['Slate','#475b75']]
const currency={BDT:'৳',USD:'$',EUR:'€',GBP:'£',INR:'₹',PKR:'Rs ',AED:'AED ',SAR:'SAR ',CAD:'CA$',AUD:'A$',MYR:'RM ',SGD:'S$',NPR:'Rs ',LKR:'Rs '}
for(const [code,symbol] of Object.entries(currency)) $('currency').add(new Option(code+'  ('+symbol.trim()+')',code))
let theme=0,logo=null,pages=[],uploadId=0
const value=id=>$(id).value.trim()
const money=n=>currency[value('currency')]+(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const cents=n=>Math.round((Number(n)||0)*100)
const dateString=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
const dateText=id=>value(id)?new Date(value(id)+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''
function add(name='',price='',qty=1){
 const row=document.createElement('div')
 row.className='row'
 row.innerHTML='<input aria-label="Product name" placeholder="Product" maxlength="140"><input aria-label="Price" type="number" min="0" max="99999999" step=".01" placeholder="0"><input aria-label="Quantity" type="number" step=".01" min=".01" max="99999" required><output></output><button type="button" aria-label="Remove product">'+icon('close')+'</button>'
 ;[name,price,qty].forEach((v,i)=>row.children[i].value=v)
 row.lastChild.onclick=()=>{row.remove();render()}
 $('items').append(row)
}
function setLogo(img){
 logo=img
 $('logo').innerHTML=icon('shop')
 if(img)$('logo').replaceChildren(img)
 $('remove').hidden=!img
}
function init(example){
 const today=new Date(),due=new Date()
 due.setDate(today.getDate()+14)
 $('editor').reset()
 $('number').value='INV-001'
 $('date').value=dateString(today)
 $('due').value=dateString(due)
 $('advance').value=example?5000:0
 $('discount').value=example?1000:0
 $('items').replaceChildren()
 uploadId++
 setLogo(null)
 if(example){
 const fields={business:'Forma Studio',phone:'+880 1712 345678',address:'24 Lake Road, Dhanmondi, Dhaka',customer:'Ayesha Rahman',mobile:'+880 1812 345678',location:'12 Park Lane, Banani, Dhaka',note:'Thank you for your business!'}
 for(const [key,v] of Object.entries(fields))$(key).value=v
 add('Brand identity design',12000);add('Business cards',15,200);add('Product packaging',2500,2)
 const img=new Image()
 img.onload=()=>{if(uploadId===1){setLogo(img);render()}}
 img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path fill="#14634d" d="M6 51 28 9h16L22 51ZM28 51l15-29 8 15-7 14Z"/><circle cx="53" cy="15" r="6" fill="#87be85"/></svg>')
 }else add()
 render()
}
$('pick').onclick=()=>$('file').click()
$('remove').onclick=()=>{uploadId++;setLogo(null);render()}
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 if(!['image/png','image/jpeg'].includes(file.type)||file.size>5242880)return alert('Choose a PNG or JPG up to 5 MB.')
 const id=++uploadId,img=new Image(),url=URL.createObjectURL(file)
 try{img.src=url;await img.decode();if(id===uploadId){setLogo(img);render()}}
 catch{alert('Could not read this image.')}finally{URL.revokeObjectURL(url)}
}
$('reset').onclick=()=>{if(confirm('Clear all fields and start a new invoice?')){init(false);window.scrollTo(0,0)}}
$('add').onclick=()=>{add();$('items').lastChild.firstChild.focus();render()}
$('editor').onsubmit=e=>e.preventDefault()
$('editor').oninput=()=>render()
function getData(){
 let subtotal=0
 const items=Array.from($('items').children,row=>{
 const [name,p,q,total]=row.children
 const price=cents(p.value),qty=Number(q.value),amount=Math.round(price*qty)
 total.textContent=money(amount)
 subtotal+=amount
 return {name:name.value,price,qty,amount}
 })
 const discount=cents(value('discount')),advance=cents(value('advance')),due=subtotal-discount-advance
 $('balance').textContent=(due<0?'Credit: ':'Balance due: ')+money(Math.abs(due))
 return {items,subtotal,discount,advance,due}
}
function draw(data,t,scale,mini=false){
 const color=themes[t][1],ink='#192921',gray='#64716e',white='#fff',tint=color+'10'
 const dark=[1,5,7].includes(t),head=dark?white:color
 const serif=[2,3,8].includes(t)
 const result=[]
 let c,y
 function rect(x,y,w,h,fill,r=0){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function font(size,weight,title=false){c.font=weight+' '+size+'px '+(title&&serif?'Georgia':'DM,Arial,sans-serif')}
 function txt(s,x,y,size=17,w=450,fill=ink,align='left',width=680,title=false){
 font(size,w,title);c.fillStyle=fill;c.textAlign=align;c.fillText(s,x,y,width)
 }
 function lines(s,width,size=17,w=450){
 font(size,w)
 const out=[]
 for(const part of s.split('\n')){
 let line=''
 for(const token of part.split(/(\s+)/)){
 if(c.measureText(line+token).width>width&&line){out.push(line.trim());line=''}
 for(const v of token){
 if(c.measureText(line+v).width>width){out.push(line);line=''}
 line+=v
 }
 }
 if(line.trim())out.push(line.trim())
 }
 return out
 }
 function page(){
 const canvas=document.createElement('canvas')
 canvas.width=800*scale;canvas.height=Math.round(800*297/210*scale)
 result.push(canvas);c=canvas.getContext('2d');c.scale(scale,scale)
 rect(0,0,800,1132,white)
 if(t===0)rect(0,0,800,9,color)
 if(dark)rect(t===5?30:0,t===5?22:0,t===5?740:800,t===5?124:150,color,t===5?18:0)
 if(t===2){rect(0,0,800,150,tint);rect(0,0,21,1132,color)}
 if(t===3)rect(54,34,692,5,color)
 if(t===4){rect(0,0,800,155,tint);rect(570,0,230,15,color)}
 if(t===6){rect(520,0,280,150,tint);rect(0,0,800,7,color)}
 if(t===7){rect(0,141,800,9,'#d6ad61');rect(0,1098,800,34,color)}
 if(t===8){rect(30,25,740,1081,color);rect(32,27,736,1077,white)}
 if(t===9){rect(0,0,28,1132,color);rect(28,0,772,150,tint)}
 const flip=[3,5,8].includes(t),x=flip?344:54
 if(logo){
 const k=Math.min(70/logo.naturalWidth,70/logo.naturalHeight)
 if(dark)rect(x,49,74,74,white,12)
 c.drawImage(logo,x+37-logo.naturalWidth*k/2,86-logo.naturalHeight*k/2,logo.naturalWidth*k,logo.naturalHeight*k)
 }
 const left=x+(logo?87:0)
 txt(value('business'),left,83,28,780,dark?white:ink,'left',logo?310:390,true)
 txt(value('phone'),left,111,16,500,dark?white:gray,'left',300)
 txt(t===2||t===8?'Invoice':'INVOICE',flip?54:746,90,46,760,head,flip?'left':'right',265,true)
 txt(value('number'),flip?55:745,119,18,600,dark?white:gray,flip?'left':'right',265)
 if(!dark)rect(54,151,692,1,'#dce2df')
 let a=180
 for(const line of lines(value('address'),690,16)){txt(line,54,a,16,450,gray);a+=21}
 a+=31
 txt('BILL TO',54,a,14,800,color)
 txt(value('customer'),54,a+32,23,740,ink,'left',390)
 txt(value('mobile'),54,a+58,16,450,gray,'left',390)
 let b=a+81
 for(const line of lines(value('location'),385,16)){txt(line,54,b,16,450,gray);b+=21}
 ;[['Invoice date',dateText('date')],['Due date',dateText('due')]].forEach(([label,d],i)=>{
 txt(label,475,a+10+i*34,16,500,gray);txt(d,746,a+10+i*34,17,650,ink,'right',150)
 })
 y=b+15
 const light=[2,4,6,8,9].includes(t)
 rect(54,y,692,48,light?tint:color,[0,4,5].includes(t)?8:0)
 if(light)rect(54,y+47,692,2,color)
 ;['Product / Service','Price','Qty','Amount'].forEach((s,i)=>txt(s,[72,477,560,730][i],y+30,16,700,light?color:white,i?'right':'left'))
 y+=48
 rect(54,1038,692,1,color)
 txt(value('business'),54,1071,15,650,color,'left',470)
 txt('Page '+result.length,746,1071,14,500,gray,'right')
 }
 page()
 for(const [i,item] of data.items.entries()){
 const rows=lines(item.name,251)
 const h=38+Math.max(1,rows.length)*22
 if(!mini && (y+h>1018 || (i===data.items.length-1 && y+h+243>1020 && i>0)))page()
 if(i%2===1&&t!==3)rect(54,y,692,h,tint)
 rows.forEach((s,j)=>txt(s,72,y+36+22*j,17,450,ink,'left',252))
 txt(money(item.price),477,y+36,17,450,ink,'right',141)
 txt(item.qty,560,y+36,17,450,ink,'right',75)
 txt(money(item.amount),730,y+36,17,600,ink,'right',160)
 y+=h;rect(54,y,692,1,'#dde3e1')
 if(mini&&i>=3)return result
 }
 if(y+243>1020&&!mini)page()
 y+=39
 if(value('note')){
 txt('NOTE',54,y,14,750,color)
 lines(value('note').replace(/\s+/g,' '),287,16).forEach((s,i)=>txt(s,54,y+29+i*21,16,450,gray))
 }
 ;[['Subtotal',data.subtotal],['Discount',-data.discount],['Total',data.subtotal-data.discount],['Advance paid',-data.advance]].forEach(([s,n],i)=>{
 txt(s,390,y,17,i===2?750:500,i===2?ink:gray)
 txt((n<0?'− ':'')+money(Math.abs(n)),730,y,17,i===2?750:500,ink,'right',200)
 y+=36
 })
 rect(370,y-11,376,61,t===3?ink:color,8)
 txt(data.due<0?'Credit':'Balance due',390,y+27,19,700,white)
 txt(money(Math.abs(data.due)),730,y+27,22,760,white,'right',210)
 return result
}
function render(){
 const data=getData()
 pages=draw(data,theme,1.5)
 $('pages').replaceChildren(...pages)
 Array.from($('styles').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===theme))
}
$('zoom').onclick=()=>{
 const copies=pages.map(p=>{const copy=document.createElement('canvas');copy.width=p.width;copy.height=p.height;copy.getContext('2d').drawImage(p,0,0);return copy})
 $('large').replaceChildren(...copies);document.querySelector('dialog').showModal()
}
$('dismiss').onclick=()=>document.querySelector('dialog').close()
$('download').onclick=async()=>{
 if(!$('editor').reportValidity())return
 if(!$('items').children.length)return alert('Add a product before downloading.')
 const button=$('download')
 button.disabled=true
 try{
 await document.fonts.ready
 const pdf=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true})
 draw(getData(),theme,2.5).forEach((p,i)=>{
 if(i)pdf.addPage()
 pdf.addImage(p.toDataURL('image/jpeg',.97),'JPEG',0,0,210,297)
 })
 pdf.save((value('number')||'Invoice').replace(/[^a-z0-9_-]/gi,'_')+'.pdf')
 }catch(e){console.error(e);alert('PDF creation failed. Please try again.')}
 finally{button.disabled=false}
}
init(true)
window.addEventListener('load',async()=>{
 await document.fonts.ready
 const sample=getData()
 themes.forEach(([name],i)=>{
 const btn=document.createElement('button')
 btn.title=name;btn.setAttribute('aria-label',name+' template')
 btn.append(draw(sample,i,.2,true)[0])
 btn.onclick=()=>{theme=i;render()}
 $('styles').append(btn)
 })
 render()
})



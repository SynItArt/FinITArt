// 상속공제 회귀 시험 — 실행: node tools/tests/calc-deductions.test.js
// 기준: 상속세 및 증여세법 (시행 2026-01-02, 시행 2027-01-01 법률 제22150호) 제18~22조·제24조·제26조·제28조·제52조의2
// 단위: 만원 (장애인신탁만 원). 기대값은 조문으로 손계산한 값입니다.
const fs=require('fs'),path=require('path'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'../..',f),'utf8');
const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,'구간 없음: '+a);return s.slice(i,j);};

const calc=read('calculator.html');
const {financeDeduction,basicDeduction,calcTax}=new Function(
  cut(calc,'const TAX_BRACKETS','function calc(){')+';return{financeDeduction,basicDeduction,calcTax};')();
const {trustCap}=new Function(cut(read('disability-trust.html'),'function trustCap','function giftTax')+';return{trustCap};')();

let n=0;const eq=(name,got,want)=>{n++;assert.strictEqual(got,want,`${name}: ${got} ≠ ${want}`);console.log('✓',name,want);};

// 제22조 금융재산 상속공제 경계값
[[0,0],[-500,0],[1500,1500],[2000,2000],[2001,2000],[5000,2000],[10000,2000],[10005,2001],[50000,10000],[100000,20000],[150000,20000]]
  .forEach(([net,want])=>eq(`금융재산공제 순금융 ${net}만`,financeDeduction(net),want));

// 제18·20·21조 기초·인적·일괄공제
eq('배우자 단독 상속',basicDeduction(1,0),20000);
eq('배우자+자녀 2',basicDeduction(1,2),50000);
eq('자녀 1 (배우자 없음)',basicDeduction(0,1),50000);
eq('자녀 6 (일괄과 같음)',basicDeduction(0,6),50000);
eq('자녀 7 (인적공제 유리)',basicDeduction(1,7),55000);

// calcTax(재산,채무,장례,사전증여,금융재산,금융채무,배우자,배우자몫,낸증여세,자녀수)
let t=calcTax(100000,0,1000,0,0,0,1,100000,0,0);           // 9.9억 − 기초 2억 − 배우자 10억 → 0
eq('배우자 단독 10억 세액',t.finalTax,0);
t=calcTax(500000,0,1000,0,0,0,1,500000,0,0);               // 49.9 − 2 − 30 = 17.9억 → 2.4억+7.9억×40%
eq('배우자 단독 50억 과세표준',t.base,179000);
eq('배우자 단독 50억 세액',t.finalTax,55600);
t=calcTax(100000,0,1000,0,5000,0,0,0,0,2);                 // 9.9 − 5 − 0.2 = 4.7억 → 1천만+3.7억×20%
eq('자녀 2, 금융 5천만 세액',t.finalTax,8400);
t=calcTax(30000,0,1000,70000,0,0,1,42857,0,2); // 과세가액 9.9억, 한도 9.9−6.5=3.4억
eq('제24조 한도',t.totD,34000);
eq('제24조 한도 과세표준',t.base,65000);
t=calcTax(30000,0,1000,10000,0,0,0,0,500,1);               // 과세가액 3.9억 ≤ 5억 → 증여세액공제 없음
eq('과세가액 5억 이하 증여세액공제',t.giftCredit,0);
eq('과세가액 5억 이하 세액',t.finalTax,0);

// 제52조의2 제3항 장애인신탁 한도 (원)
eq('신탁 한도 2026-12-31 23:59 KST',trustCap(new Date('2026-12-31T23:59:59+09:00')),500000000);
eq('신탁 한도 2027-01-01 00:00 KST',trustCap(new Date('2027-01-01T00:00:00+09:00')),1000000000);
console.log(`\n${n}개 통과`);

const dns=require('dns').promises;
exports.safe=async u=>{let x;try{x=new URL(u)}catch{return 0}
if(!/^https?:$/.test(x.protocol))return 0;
try{const{address}=await dns.lookup(x.hostname);return !/^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1|fc|fd|fe80)/i.test(address)}catch{return 0}};

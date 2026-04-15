const host = window.location.hostname;
console.log("Rajeev production",host);

 let pathname=  window.location.pathname.split('/')[1];
 let  apiBaseUrl1= `${window.location.origin}/${window.location.pathname.split('/')[1]}`
 console.log("Rajeev production pathname",pathname+"---apiBaseUrl1 ---"+apiBaseUrl1);
let apiBaseUrl = '';

if(host==='172.16.1.31')
{
  apiBaseUrl = 'http://172.16.1.31:8080/cst-planetarium-ticketing-system';
}
else if(host === '101.0.36.60'){
 apiBaseUrl = 'http://101.0.36.60:8080/cst-planetarium-ticketing-system';
}
else if(host === '122.184.83.139'){
 apiBaseUrl = 'http://122.184.83.139:80/super-admin-erp';
}
else if(host === '172.16.1.48'){
 apiBaseUrl = 'http://172.16.1.48:8081/super-admin-erp';
}
else{
apiBaseUrl = 'http://localhost:8080';
}
// apiBaseUrl='www.ignitiaerpsuite.com';
export const environment = {
    production: false,
  // Dynamically get the WAR context path
 // contextPath: window.location.pathname.split('/')[1], // e.g., 'cst-planterium'
  // Base API URL
  //apiBaseUrl: `${window.location.origin}/${window.location.pathname.split('/')[1]}`
//  apiBaseUrl: `${window.location.origin}/cst-planetarium-ticketing-system`
  // Example for production you can override:
  // apiBaseUrl: 'http://172.16.1.31:8080/cst-planterium'

  apiBaseUrl

  };
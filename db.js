const mysql=require('mysql2');
const db=mysql.createConnection({
host:"localhost",
user:"root",
password:"2006",
database:"college"
});


db.connect((error)=>{
    if(error){
       console.log("database is not connected");
    }
    else{
        console.log("database is connected");
    }
});

module.exports=db;
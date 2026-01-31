
const mongoose=require('mongoose')


const dbConnection=async()=>{
    try{
       const isConnected=await mongoose.connect(process.env.MONGODB_URL)
       if(isConnected){
        console.log('mongodb connection successfully');
        
       }else{
        console.log('error');
        
       }

    }catch(error){
        console.log(error);
        
    }
}

module.exports=dbConnection

// require("dotenv").config()
// const mongoose=require("mongoose")
// const { MongoMemoryServer } = require('mongodb-memory-server');



// const dbconnection=async()=>{
//     try{
//         let conn;
//         if (process.env.NODE_ENV === 'test'|| process.env.NODE_ENV === 'development') {
//             const mongoServer= await MongoMemoryServer.create();
//             const mongoUri=mongoServer.getUri();
//             conn=await mongoose.connect(mongoUri)
//             console.log("database is connect successfully memory db")
//         }else{
//             conn=await mongoose.connect(process.env.MONGODB_URL)
//             console.log("connected mongodb successfully")
//         }
        
        
        

//     }catch(error){
//         console.log("data not connected",error.massage)

//     }
// }
// module.exports=dbconnection
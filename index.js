const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const express = require('express');
const cors = require('cors')
require('dotenv').config();
const port = 3000;

const app = express();

app.use(cors())
app.use(express.json())


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.djweinm.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

// Database
    const database = client.db('incubator');
    const petServices = database.collection('pet_services')

    app.post('/add-service', async (req, res)=>{
        // const data = {
        //     serviceName: "Winter Boarding & Cozy Shelter",
        //     providerName: "WarmPaws Lodge",
        //     providerEmail: "contact@warmpaws.com",
        //     price: 45,
        //     rating: 4.8,
        //     slotsAvailable: 5,
        //     description: "Our heated indoor kennels offer a warm and comfortable place for your pets during chilly winter days. Each space includes soft bedding, blankets, and constant supervision to ensure safety and peace of mind.",
        //     image: "https://d2zp5xs5cp8zlg.cloudfront.net/image-93785-800.jpg",
        //     category: "Boarding"
        //   }

        const data = req.body
        console.log(data)

       const result = await petServices.insertOne(data)
        res.send(result)
    })

    app.get('/get-services', async (req, res)=>{
       const result = await petServices.find().toArray();
       res.send(result)
    })


    app.get('/sorted-services', async (req, res)=>{
       const result = await petServices.find().sort({_id: -1}).limit(6).toArray();
       res.send(result)
    })

    app.get('/single-service/:id', async (req, res)=>{
        const myId = req.params.id;
        console.log(myId);
        
        const query = {_id: new ObjectId(myId)}
        const result = await petServices.findOne(query)
        res.send(result)
    })

    app.put('/update-service/:id', async(req, res)=>{
        const id = req.params.id
        const data = req.body
        
        const query = {_id: new ObjectId(id)}

        console.log(data);
        

        const updateService = {
            $set: data
        }

        const result = await petServices.updateOne(query,updateService)
        res.send(result)

    })

    app.delete('/delete-service', async(req, res)=>{
        const {id} = req.query
        console.log(id);
        
        const query = {_id: new ObjectId(id)}

        const result = await petServices.deleteOne(query)
        res.send(result)
    })

    
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req,res)=>{
    res.send('Hello, Server is running')
} )

app.listen(port, ()=>{
    console.log(`server is running in port: ${port}`);
    
})


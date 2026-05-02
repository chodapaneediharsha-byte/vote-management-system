const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/vote-system')
.then(() => console.log("MongoDB connected locally"))
.catch(err => console.log(err));
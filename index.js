const express = require('express');

const app = express();

// Pirated from Sample_Activity
const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost/userDB');

const User = require("./database/models/User");
const path = require('path') // our path directory

app.use(express.json()) // use json
app.use(express.urlencoded( {extended: true})); // files consist of more than strings
app.use(express.static('public')) // we'll add a static directory named "public"
// 
// FOR PASSWORD HASHING:
const bcrypt = require('bcrypt');


//-----------------------------------------------------------------------------------------------------


// IsAuthenticatedFunction() a.k.a Step 2
// req.session <- Contains values regarding the corresponding session

////////////////////////////////////////////

// FOR PASSWORD HASHING

var count_salt = 10; // You can adjust this value as needed
// Salt value = computational "hash value" // Salt is in Hashbrowns, delicious potato snacks / food :D
// 9 - 12 or 10 - 12


app.get('/',(req,res) => {
    res.sendFile(__dirname +'/index.html');
})

app.post('/register', async (req, res) => {
  const { username, password } = req.body;

  try 
  {
    const saltRounds = count_salt;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();

    res.send('User registered successfully! <a href="/">Return</a>');
    // Redirect them to login
    /// Perform 2FA for validating accounts
  } 
  catch (error) 
  {
    console.error(error);
    res.send('An error occurred. Either connection to the DB failed or a User with the username has already been registered. <a href="/">Return</a>');
  }
});


app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });

    if (!user) {
      return res.send('Invalid credentials. Check Username and Password Combination. <a href="/">Return</a>');
    }

    var match = await bcrypt.compare(password, user.password);

    if (match) {
      res.send('Login successful! Welcome '+username+'! <a href="/">Return</a>');

      // set up session
      // Redirect to the home page of your app / main user hub
    } else {
      res.send('Invalid credentials. Check Username and Password Combination. <a href="/">Return</a>');
    }
  } catch (error) {
    console.error(error);
  }
});



const PORT= 5000;
app.listen(PORT, () => {
    console.log("Listening to Port 5000");
});
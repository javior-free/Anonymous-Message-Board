'use strict';
require('dotenv').config();
const express     = require('express');
const bodyParser  = require('body-parser');
const cors        = require('cors');
const helmet      = require('helmet');
const mongoose    = require('mongoose');

const apiRoutes         = require('./routes/api.js');
const fccTestingRoutes  = require('./routes/fcctesting.js');
const runner            = require('./test-runner');

const app = express();

// Seguridad requerida
app.use(helmet({
  hidePoweredBy: true,
  noSniff: true,
  referrerPolicy: { policy: "same-origin" } 
}));

// Middleware
app.use('/public', express.static(process.cwd() + '/public'));
app.use(cors({origin: '*'})); // FCC only
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Front-end
app.route('/b/:board/')
  .get((req, res) => res.sendFile(process.cwd() + '/views/board.html'));
app.route('/b/:board/:threadid')
  .get((req, res) => res.sendFile(process.cwd() + '/views/thread.html'));
app.route('/')
  .get((req, res) => res.sendFile(process.cwd() + '/views/index.html'));

// For FCC tests
fccTestingRoutes(app);

// API routing
apiRoutes(app);

// 404
app.use((req, res) => {
  res.status(404).type('text').send('Not Found');
});


// CONEXIÓN A MONGO + TESTS
mongoose.connect(process.env.MONGO_URI) /*, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})¨*/
.then(() => {
  console.log("MongoDB connected");

  const listener = app.listen(process.env.PORT || 3000, () => {
    console.log('Your app is listening on port ' + listener.address().port);

    if (process.env.NODE_ENV === 'test') {
      console.log('Running Tests...');
      setTimeout(() => {
        try {
          runner.run();
        } catch (e) {
          console.log('Tests are not valid:');
          console.error(e);
        }
      }, 500); // menor timeout → tests más rápidos
    }
  });
})
.catch(err => console.error("MongoDB error:", err));

module.exports = app;

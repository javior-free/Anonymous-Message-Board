const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

let testThreadId;
let testReplyId;

suite('Functional Tests', function() {

  // 1. POST /api/threads/:board
  test('Creating a new thread: POST /api/threads/{board}', function(done) {
    chai
      .request(server)
      .post('/api/threads/test')
      .send({
        text: 'Test thread',
        delete_password: 'pass123'
      })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.text, 'Test thread');
        testThreadId = res.body._id;
        done();
      });
  });

  // 2. GET /api/threads/:board
  test('Viewing the 10 most recent threads: GET /api/threads/{board}', function(done) {
    chai
      .request(server)
      .get('/api/threads/test')
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtMost(res.body.length, 10);
        done();
      });
  });

  // 3. DELETE wrong password
  test('Deleting thread with incorrect password: DELETE /api/threads/{board}', function(done) {
    chai
      .request(server)
      .delete('/api/threads/test')
      .send({
        thread_id: testThreadId,
        delete_password: 'wrongpassword'
      })
      .end((err, res) => {
        assert.equal(res.text, 'incorrect password');
        done();
      });
  });

  // 4. REPORT thread
  test('Reporting a thread: PUT /api/threads/{board}', function(done) {
    chai
      .request(server)
      .put('/api/threads/test')
      .send({
        thread_id: testThreadId
      })
      .end((err, res) => {
        assert.equal(res.text, 'reported');
        done();
      });
  });

  // 5. POST /api/replies/:board
  test('Creating a new reply: POST /api/replies/{board}', function(done) {
    chai
      .request(server)
      .post('/api/replies/test')
      .send({
        thread_id: testThreadId,
        text: 'Test reply',
        delete_password: 'replypass'
      })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.replies.length, 1);
        testReplyId = res.body.replies[0]._id;
        done();
      });
  });

  // 6. GET full thread
  test('Viewing a single thread: GET /api/replies/{board}', function(done) {
    chai
      .request(server)
      .get('/api/replies/test')
      .query({ thread_id: testThreadId })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body._id, testThreadId);
        assert.isArray(res.body.replies);
        done();
      });
  });

  // 7. DELETE reply wrong password
  test('Deleting a reply with incorrect password: DELETE /api/replies/{board}', function(done) {
    chai
      .request(server)
      .delete('/api/replies/test')
      .send({
        thread_id: testThreadId,
        reply_id: testReplyId,
        delete_password: 'wrong'
      })
      .end((err, res) => {
        assert.equal(res.text, 'incorrect password');
        done();
      });
  });

  // 8. REPORT reply
  test('Reporting a reply: PUT /api/replies/{board}', function(done) {
    chai
      .request(server)
      .put('/api/replies/test')
      .send({
        thread_id: testThreadId,
        reply_id: testReplyId
      })
      .end((err, res) => {
        assert.equal(res.text, 'reported');
        done();
      });
  });

  // 9. DELETE reply correct password
  test('Deleting a reply: DELETE /api/replies/{board}', function(done) {
    chai
      .request(server)
      .delete('/api/replies/test')
      .send({
        thread_id: testThreadId,
        reply_id: testReplyId,
        delete_password: 'replypass'
      })
      .end((err, res) => {
        assert.equal(res.text, 'success');
        done();
      });
  });

  // 10. DELETE thread correct password
  test('Deleting thread with correct password: DELETE /api/threads/{board}', function(done) {
    chai
      .request(server)
      .delete('/api/threads/test')
      .send({
        thread_id: testThreadId,
        delete_password: 'pass123'
      })
      .end((err, res) => {
        assert.equal(res.text, 'success');
        done();
      });
  });

});

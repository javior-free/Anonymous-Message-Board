'use strict';
const mongoose = require('mongoose');
const Thread = require('../models/Thread');

module.exports = function (app) {

 
  // THREADS ROUTES
    app.route('/api/threads/:board')

    .post(async (req, res) => {
      const board = req.params.board;
      const { text, delete_password } = req.body;

      try {
        const newThread = await Thread.create({
          board,
          text,
          delete_password,
          replies: [],
          replycount: 0
        });

        res.json({
          _id: newThread._id,
          text: newThread.text,
          created_on: newThread.created_on,
          bumped_on: newThread.bumped_on
        });

      } catch (err) {
        res.status(500).send('Error creating thread');
      }
    })

    .get(async (req, res) => {
      const board = req.params.board;

      try {
        const threads = await Thread
          .find({ board })
          .sort({ bumped_on: -1 })
          .limit(10)
          .lean();

        const cleanThreads = threads.map(t => ({
          _id: t._id,
          text: t.text,
          created_on: t.created_on,
          bumped_on: t.bumped_on,
          replycount: t.replycount,
          replies: t.replies.slice(-3).map(r => ({
            _id: r._id,
            text: r.text,
            created_on: r.created_on
          }))
        }));

        res.json(cleanThreads);

      } catch (err) {
        res.status(500).send('Error retrieving threads');
      }
    })

    .delete(async (req, res) => {
      const { thread_id, delete_password } = req.body;

      const thread = await Thread.findById(thread_id);
      if (!thread) return res.send('Thread not found');

      if (thread.delete_password !== delete_password)
        return res.send('incorrect password');

      await Thread.findByIdAndDelete(thread_id);
      res.send('success');
    })

    .put(async (req, res) => {
      const { thread_id } = req.body;

      const thread = await Thread.findById(thread_id);
      if (!thread) return res.send('Thread not found');

      thread.reported = true;
      await thread.save();

      res.send('reported');
    });


  // REPLIES ROUTES
    app.route('/api/replies/:board')

    .post(async (req, res) => {
      const board = req.params.board;
      const { thread_id, text, delete_password } = req.body;

      const thread = await Thread.findById(thread_id);
      if (!thread) return res.send('Thread not found');

      const now = new Date();

      const reply = {
        _id: new mongoose.Types.ObjectId(), // ID válido
        text,
        delete_password,
        reported: false,
        created_on: now
      };

      thread.replies.push(reply);
      thread.replycount++;
      thread.bumped_on = now;
      await thread.save();

      res.json({
        _id: thread._id,
        text: thread.text,
        created_on: thread.created_on,
        bumped_on: thread.bumped_on,
        replies: thread.replies.map(r => ({
          _id: r._id,
          text: r.text,
          created_on: r.created_on
        }))
      });
    })

    .get(async (req, res) => {
      const thread_id = req.query.thread_id;

      const thread = await Thread.findById(thread_id).lean();
      if (!thread) return res.send('Thread not found');

      const cleanThread = {
        _id: thread._id,
        text: thread.text,
        created_on: thread.created_on,
        bumped_on: thread.bumped_on,
        replies: thread.replies.map(r => ({
          _id: r._id,
          text: r.text,
          created_on: r.created_on
        }))
      };

      res.json(cleanThread);
    })

    .delete(async (req, res) => {
      const { thread_id, reply_id, delete_password } = req.body;

      const thread = await Thread.findById(thread_id);
      if (!thread) return res.send('Thread not found');

      const reply = thread.replies.id(reply_id) || thread.replies.find(r => r._id == reply_id);
      if (!reply) return res.send('Reply not found');

      if (reply.delete_password !== delete_password)
        return res.send('incorrect password');

      reply.text = '[deleted]';

      await thread.save();
      res.send('success');
    })

    .put(async (req, res) => {
      const { thread_id, reply_id } = req.body;

      const thread = await Thread.findById(thread_id);
      if (!thread) return res.send('Thread not found');

      const reply = thread.replies.id(reply_id) || thread.replies.find(r => r._id == reply_id);
      if (!reply) return res.send('Reply not found');

      reply.reported = true;
      await thread.save();

      res.send('reported');
    });

};

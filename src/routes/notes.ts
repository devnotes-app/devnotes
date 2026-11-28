import { Router } from 'express';
import { getNote, listNotes, tagsForNote, type Db } from '../db';

export function noteRoutes(db: Db) {
  const router = Router();
  router.get('/notes', (req, res) => {
    const tag = typeof req.query.tag === 'string'
      ? req.query.tag : undefined;
    const notes = listNotes(db, tag);
    res.render('notes', { notes, tag });
  });
  router.get('/notes/:id', (req, res) => {
    const note = getNote(db, Number(req.params.id));
    if (!note) return res.status(404).render('404');
    res.render('note', { note, tags: tagsForNote(db, note.id) });
  });
  return router;
}

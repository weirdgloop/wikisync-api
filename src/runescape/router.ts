import express from 'express';
import { RunescapeService, RunescapeGetDataReturn } from './service';
import { LeagueTransformer } from './transformers/LeagueTransformer';
import { MANIFEST_VERSION, REQUIRED_VARBITS, REQUIRED_VARPS } from './constants';
import { QuestTransformer } from './transformers/QuestTransformer';
import { GeneralTransformer } from './transformers/GeneralTransformer';
import { HideyHoleTransformer } from './transformers/HideyHoleTransformer';

// 0.00 will handle no requests, 0.20 will handle 20% of requests, 1.00 will handle all requests
const PROPORTION_OF_SUBMIT_REQUESTS_TO_HANDLE = 1.00;
const PROPORTION_OF_GET_PROFILE_REQUESTS_TO_HANDLE = 1.00;

export const router = express.Router();

router.get('/manifest', (req, res) => {
  res.json({
    varbits: REQUIRED_VARBITS,
    varps: REQUIRED_VARPS,
    version: MANIFEST_VERSION,
    timestamp: new Date(),
  });
});

/**
 * Submits player data from the Runescape 3 client to our database
 */
router.post('/submit', async (req, res) => {
  if (Math.random() > PROPORTION_OF_SUBMIT_REQUESTS_TO_HANDLE) {
    return res.status(500).json({ error: 'Internal error. Please try again later.' });
  }
  if (!req.body.username || !req.body.data || !req.body.profile) {
    return res.status(400).json({ error: 'Must have a "username", "data", and "profile" key.' });
  }

  await RunescapeService.parseAndSaveData(req.body);
  res.json({ success: true });
});

/**
 * Gets player data from our database
 */
router.get('/player/:username/:profile', async (req, res) => {
  if (Math.random() > PROPORTION_OF_GET_PROFILE_REQUESTS_TO_HANDLE) {
    return res.status(500).json({ error: 'Internal error. Please try again later.' });
  }
  if (!req.params.username || !req.params.profile) {
    return res.status(400).json({ error: 'Missing required data.' });
  }

  const raw = !!req.query.raw;

  // TODO make sure it works for RS data format
  const data = await RunescapeService.getDataForUser(req.params.username, req.params.profile, raw) as RunescapeGetDataReturn;

  let json: object = {
    username: req.params.username,
    timestamp: new Date(),
  };

  if (raw) {
    json = {
      ...json,
      ...data,
    };
  } else {
    if (!Object.keys(data.varbs).length && !Object.keys(data.varps).length) {
      res.status(400).json({ code: 'NO_USER_DATA', error: 'No user data found.' });
      return;
    }

    const questCompletion = await QuestTransformer.getQuestCompletionStates(data);
    const leagueTasks = await LeagueTransformer.getLeagueTasks(data);
    const hideyHoleStates = HideyHoleTransformer.getHideyHoleStates(data);
    const isIronman = GeneralTransformer.isIronman(data);

    json = {
      ...json,
      league_tasks: leagueTasks,
      levels: data.levels,
      quests: questCompletion,
      hidey_holes: hideyHoleStates,
      // -2 is used for completed achievements, see https://developer.runescape.com/rs/game/config/achievementtype.html#achievementprogresstype
      ach: data.ach ? Object.entries(data.ach).filter(([, v]) => v === -2).flatMap(([k]) => k) : null,
      im: isIronman
    };
  }

  res.setHeader('Cache-Control', 'no-cache').json(json);
});

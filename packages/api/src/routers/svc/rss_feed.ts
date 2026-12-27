/* eslint-disable @typescript-eslint/no-misused-promises */
import express from 'express'
import { queueRSSRefreshAllFeedsJob } from '../../jobs/rss/refreshAllFeeds'
import { readPushSubscription } from '../../pubsub'
import { logger } from '../../utils/logger'

export function rssFeedRouter() {
  const router = express.Router()

  router.post('/fetchAll', async (req, res) => {
    logger.info('fetch all rss feeds')

    try {
      const { message: msgStr, expired } = readPushSubscription(req)
      logger.info(`read pubsub message`, { msgStr, expired })

      if (expired) {
        logger.info('discarding expired message')
        return res.status(200).send('Expired')
      }

      await queueRSSRefreshAllFeedsJob()
    } catch (error) {
      logger.error('error fetching rss feeds', error)
      return res.status(500).send('Internal Server Error')
    }

    res.send('OK')
  })

  return router
}

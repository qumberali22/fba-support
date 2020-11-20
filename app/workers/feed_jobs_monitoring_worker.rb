class FeedJobsMonitoringWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  def perform()
    feeds = Feed.where("status = ? AND created_at < ?", "processing", Time.now - 1.hour)
    feeds.each do |feed|
      queue = Sidekiq::Queue.new('critical')
      feed_jobs = queue.select{|q| q.klass == 'FeedCreateWorker'}
      if feed_jobs.size > 3
        UserMailer.enqueued_feeds(Feed.where(id: feed_jobs.map{|job| job.args.first})).deliver_now
        return
      end

      feed_jobs.each do |job|
        if feed.id == job.args.first
          job.delete
          FeedCreateWorker.new.perform(feed.id)
        end
      end
    end
  end

end
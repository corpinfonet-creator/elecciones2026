-- CreateTable
CREATE TABLE "IpVoteCounter" (
    "id" TEXT NOT NULL,
    "electionId" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "voteCount" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IpVoteCounter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IpVoteCounter_electionId_idx" ON "IpVoteCounter"("electionId");

-- CreateIndex
CREATE UNIQUE INDEX "IpVoteCounter_electionId_ipHash_key" ON "IpVoteCounter"("electionId", "ipHash");

-- AddForeignKey
ALTER TABLE "IpVoteCounter" ADD CONSTRAINT "IpVoteCounter_electionId_fkey" FOREIGN KEY ("electionId") REFERENCES "Election"("id") ON DELETE CASCADE ON UPDATE CASCADE;

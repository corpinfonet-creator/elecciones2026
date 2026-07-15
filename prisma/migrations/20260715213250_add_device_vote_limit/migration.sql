-- CreateTable
CREATE TABLE "DeviceVoteCounter" (
    "id" TEXT NOT NULL,
    "electionId" TEXT NOT NULL,
    "deviceHash" TEXT NOT NULL,
    "voteCount" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DeviceVoteCounter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DeviceVoteCounter_electionId_idx" ON "DeviceVoteCounter"("electionId");

-- CreateIndex
CREATE UNIQUE INDEX "DeviceVoteCounter_electionId_deviceHash_key" ON "DeviceVoteCounter"("electionId", "deviceHash");

-- AddForeignKey
ALTER TABLE "DeviceVoteCounter" ADD CONSTRAINT "DeviceVoteCounter_electionId_fkey" FOREIGN KEY ("electionId") REFERENCES "Election"("id") ON DELETE CASCADE ON UPDATE CASCADE;

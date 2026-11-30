import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaChevronLeft } from "react-icons/fa";
import PendingQuestDetailsModal from "../components/pendingQuestDetailsModal";
import { getCommunity } from "../data/communities";
import {
  formatQuestDate,
  getCommunityQuests,
  reviewQuest,
  type QuestProps,
} from "../data/quests";
import NotFound from "./notFound";
import "./pending-quests.css";

export default function PendingQuests() {
  const { communityId } = useParams();
  const community = getCommunity(communityId);

  const [selectedQuest, setSelectedQuest] = useState<QuestProps | null>(null);
  const [, setQuestDataVersion] = useState(0);

  // Only moderated communities have a pending-review page.
  if (!community || !community.isModerated) {
    return <NotFound />;
  }

  const quests = getCommunityQuests(community.id, "pending");

  function handleReview(questId: string, action: "approve" | "deny") {
    reviewQuest(questId, action);

    // Re-render so the reviewed quest disappears from the list.
    setQuestDataVersion((version) => version + 1);
  }

  return (
    <main className="pending-quests-page">
        <Link
        to={`/communities/${community.id}`}
        className="community-back-link"
        >
        <FaChevronLeft aria-hidden="true" />
        {community.name}
        </Link>

      <div className="pending-quests-heading">
        <h2>{community.name}</h2>
        <p className="pending-quests-subheading">Pending Quests</p>
      </div>

      <section
        className="pending-quests-panel"
        aria-labelledby="pending-list-title"
      >
        <h3 id="pending-list-title">Awaiting review</h3>

        {quests.length === 0 ? (
          <p className="pending-quests-empty">
            No quests are waiting for approval.
          </p>
        ) : (
          <div className="pending-quest-list">
            {quests.map((quest) => (
              <button
                type="button"
                className="pending-quest"
                key={quest.id}
                onClick={() => setSelectedQuest(quest)}
              >
                <span className="pending-quest-name">{quest.name}</span>
                <span className="pending-quest-date">
                  {formatQuestDate(quest.date)}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {selectedQuest && (
        <PendingQuestDetailsModal
          key={selectedQuest.id}
          quest={selectedQuest}
          onClose={() => setSelectedQuest(null)}
          onReview={(action) => handleReview(selectedQuest.id, action)}
        />
      )}
    </main>
  );
}
import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  FaChevronLeft,
  FaClipboardList,
  FaCog,
  FaEllipsisV,
  FaShieldAlt,
  FaSignOutAlt,
} from "react-icons/fa";
import { toast } from "react-toastify";
import CreateQuestButton from "../components/createQuestButton";
import CreateQuestModal from "../components/createQuestModal";
import QuestDetailsModal from "../components/questDetailsModal";
import {
  getCommunity,
  isJoined,
  leaveCommunity,
} from "../data/communities";
import {
  formatQuestDate,
  getCommunityQuests,
  hasRsvped,
  rsvpToQuest,
  submitQuest,
  type QuestProps,
} from "../data/quests";
import { bannerStyle } from "../utils/bannerStyle";
import NotFound, { NOT_FOUND_PATH } from "./notFound";
import "./community-quests.css";
import Modal from "../components/modal";

type QuestListProps = {
  quests: QuestProps[];
  emptyText: string;
  onSelect: (quest: QuestProps) => void;
  signedUpQuestIds: string[];
};

function QuestList({
  quests,
  emptyText,
  onSelect,
  signedUpQuestIds,
}: QuestListProps) {
  if (quests.length === 0) {
    return <p className="empty-quests">{emptyText}</p>;
  }

  return (
    <div className="quest-list">
      {quests.map((quest) => {
        const hasSignedUp = signedUpQuestIds.includes(quest.id);

        return (
          <button
            key={quest.id}
            type="button"
            className={`quest-list-item ${
              hasSignedUp ? "quest-list-item--joined" : ""
            }`}
            onClick={() => onSelect(quest)}
          >
            <span className="quest-name-with-check">
              <span className="quest-name">{quest.name}</span>

              {hasSignedUp && (
                <span className="quest-joined-mark" aria-label="Signed up">
                  ✓
                </span>
              )}
            </span>

            <span className="quest-date">{formatQuestDate(quest.date)}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function CommunityQuests() {
  const { communityId } = useParams();
  const community = getCommunity(communityId);
  const navigate = useNavigate();
  const [selectedQuest, setSelectedQuest] = useState<QuestProps | null>(null);
  const [showCreateQuest, setShowCreateQuest] = useState(false);
  // Bumped after submit/review/RSVP so quests re-read from the data module
  const [, setQuestDataVersion] = useState(0);
  const [showLeaveConfirmation, setShowLeaveConfirmation] = useState(false);
  const [showCommunityMenu, setShowCommunityMenu] = useState(false);

  if (!community) {
    return <NotFound />;
  }

  if (!isJoined(community.id)) {
    return <Navigate to="/communities" replace />;
  }

  const quests = getCommunityQuests(community.id, "approved");
  const signedUpQuestIds = quests
    .filter((quest) => hasRsvped(quest.id))
    .map((quest) => quest.id);
  const activeQuests = quests.filter((quest) => quest.status === "active");
  const upcomingQuests = quests.filter((quest) => quest.status === "upcoming");
  const currentCommunityId = community.id;
  const isModeratedCommunity = community.isModerated;
  const pendingQuestCount = isModeratedCommunity
    ? getCommunityQuests(community.id, "pending").length
    : 0;
  
  function handleSubmitForReview(quest: QuestProps) {
    submitQuest(quest, currentCommunityId);
    setQuestDataVersion((version) => version + 1);
    setShowCreateQuest(false);
    toast.success(
      isModeratedCommunity
        ? `${quest.name} was submitted for review!`
        : `${quest.name} was posted to Upcoming Quests!`,
    );
  }

  function handleRsvp(questId: string) {
    rsvpToQuest(questId);
    setQuestDataVersion((version) => version + 1);
  }
  
  return (
    <>
      <div className="community-page">
        <Link to="/communities" className="community-back-link">
          <FaChevronLeft aria-hidden="true" />
          Communities
        </Link>

        <section
          className="community-banner"
          style={bannerStyle(community.bannerUrl, true)}
        >
          <button
            type="button"
            className="community-menu-button"
            aria-label="Community options"
            title="Community options"
            onClick={() => setShowCommunityMenu(true)}
          >
            <FaEllipsisV aria-hidden="true" />
          </button>

          <div className="community-heading">
            <div className="community-title">
              <h2 className="page-title">{community.name}</h2>

              {isModeratedCommunity && (
                <span className="moderator-badge">
                  <FaShieldAlt aria-hidden="true" />
                  Moderator
                </span>
              )}
            </div>
          </div>

          <p>{community.description}</p>

          {isModeratedCommunity && (
            <div className="community-actions">
              <button
                type="button"
                className="pending-quests-button"
                onClick={() => navigate(`/communities/${community.id}/pending`)}
              >
                <FaClipboardList aria-hidden="true" />
                Pending
                {pendingQuestCount > 0 && (
                  <span
                    className="pending-quests-count"
                    aria-label={`${pendingQuestCount} pending`}
                  >
                    {pendingQuestCount}
                  </span>
                )}
              </button>
            </div>
          )}
        </section>

        <div className="quest-sections">
          <section className="active-quests">
            <h3 className="section-title">Active Quests</h3>
            <QuestList
              quests={activeQuests}
              emptyText="None at the moment..."
              onSelect={setSelectedQuest}
              signedUpQuestIds={signedUpQuestIds}
            />
          </section>

          <section className="upcoming-quests">
            <h3 className="section-title">Upcoming Quests</h3>
            <QuestList
              quests={upcomingQuests}
              emptyText="None at the moment..."
              onSelect={setSelectedQuest}
              signedUpQuestIds={signedUpQuestIds}
            />
          </section>
        </div>
      </div>

      <CreateQuestButton onClick={() => setShowCreateQuest(true)} />

      {showCreateQuest && (
        <CreateQuestModal
          communityName={community.name}
          communityRequirements={community.questRequirements}
          onSubmitForReview={handleSubmitForReview}
          onClose={() => setShowCreateQuest(false)}
        />
      )}

      {selectedQuest && (
        <QuestDetailsModal
          key={selectedQuest.id}
          quest={selectedQuest}
          onClose={() => setSelectedQuest(null)}
          onRsvp={handleRsvp}
        />
      )}

      {showCommunityMenu && (
        <Modal
          label={`${community.name} options`}
          onClose={() => setShowCommunityMenu(false)}
          className="community-menu-modal"
        >
          <h2>{community.name}</h2>
          <p className="community-menu-status">You have joined this community.</p>

          <div className="community-menu-options">
            {isModeratedCommunity && (
              <button
                type="button"
                onClick={() => {
                  setShowCommunityMenu(false);
                  toast.info("Community settings are not implemented yet!");
                  navigate(NOT_FOUND_PATH, {
                    state: { feature: "Community settings" },
                  });
                }}
              >
                <FaCog aria-hidden="true" />
                Settings
              </button>
            )}

            <button
              type="button"
              className="community-menu-leave"
              onClick={() => {
                setShowCommunityMenu(false);
                setShowLeaveConfirmation(true);
              }}
            >
              <FaSignOutAlt aria-hidden="true" />
              Leave community
            </button>
          </div>
        </Modal>
      )}

      {showLeaveConfirmation && (
        <Modal
          label={`Leave ${community.name}?`}
          onClose={() => setShowLeaveConfirmation(false)}
          className="leave-community-modal"
        >
          <h2>Leave {community.name}?</h2>
          <p>Are you sure you want to leave this community?</p>

          <div className="leave-community-actions">
            <button
              type="button"
              onClick={() => setShowLeaveConfirmation(false)}
            >
              Stay
            </button>

            <button
              type="button"
              onClick={() => {
                leaveCommunity(community.id);
                setShowLeaveConfirmation(false);
                navigate("/communities", { replace: true });
                toast.success(`You left ${community.name}.`);
              }}
            >
              Leave community
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

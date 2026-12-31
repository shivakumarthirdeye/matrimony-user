import Button from "../../../components/ui/Button";
import { useConnections } from "../../connections/connectionContext";
import VerifiedMark from "./VerifiedMark";

const ReceivedRequestRow = ({
  request,
  busyAction = "",
  onView,
  onAccept,
  onReject,
}) => {
  const isBusy = Boolean(busyAction);
  const { isProfileViewed } = useConnections();
  const profileViewed = isProfileViewed(request.profileId, request.userId);

  return (
    <article className="grid gap-4 rounded-sm border border-gray-200 bg-white px-5 py-4 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center lg:px-10">
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        <img
          src={request.avatar}
          alt={request.name}
          onClick={() => onView?.(request)}
          role="button"
          tabIndex={0}
          className="h-16 w-16 cursor-pointer rounded-full object-cover"
        />

        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="min-w-0 break-words text-lg font-bold text-gray-950">{request.name}</h3>
            {request.verified && <VerifiedMark />}
          </div>
          <p className="mt-1 break-words text-xs font-semibold text-gray-800">
            {request.age} Years <span className="ml-4">{request.profession}</span>
          </p>
          <p className="mt-1 text-xs font-medium text-gray-400">{request.receivedAt}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-3 sm:flex">
        <Button
          variant={profileViewed ? "success" : "secondary"}
          size="sm"
          className="h-9 rounded-md text-xs"
          onClick={() => onView?.(request)}
          disabled={isBusy}
        >
          {profileViewed ? "Profile Viewed" : "View Profile"}
        </Button>
        <Button
          variant="success"
          size="sm"
          className="h-9 rounded-md text-xs"
          onClick={() => onAccept?.(request)}
          disabled={isBusy}
        >
          {busyAction === "accept" ? "Checking..." : "Accept"}
        </Button>
        <Button
          variant="danger"
          size="sm"
          className="h-9 rounded-md text-xs"
          onClick={() => onReject?.(request)}
          disabled={isBusy}
        >
          {busyAction === "reject" ? "Rejecting..." : "Reject"}
        </Button>
      </div>
    </article>
  );
};

export default ReceivedRequestRow;

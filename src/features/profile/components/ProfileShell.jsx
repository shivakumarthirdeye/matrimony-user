import Container from "../../../components/layout/Container";
import ProfilePageHeader from "./ProfilePageHeader";

const ProfileShell = ({ title, subtitle, children }) => {
  return (
    <div className="bg-[#f7f7f7] py-10 sm:py-12">
      <Container className="max-w-6xl">
        <ProfilePageHeader title={title} subtitle={subtitle} />
        <div className="min-w-0">{children}</div>
      </Container>
    </div>
  );
};

export default ProfileShell;

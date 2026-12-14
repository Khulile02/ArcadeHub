import TopMusicPlayer from "./TopMusicPlayer";

export default function ExperienceLayout({ children }) {
  return (
    <>
      <TopMusicPlayer />
      {children}
    </>
  );
}

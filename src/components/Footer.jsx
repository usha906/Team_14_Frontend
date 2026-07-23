import "./footer.css";

export default function Footer() {
  return (
    <footer className="qc-footer">
      <div className="container qc-footer-inner">
        <span>QuickCart © {new Date().getFullYear()}. Freshness delivered daily.</span>
        <div className="qc-footer-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="#">Help Center</a>
        </div>
      </div>
    </footer>
  );
}

// Liens en <a> classiques : "/" et "/immobilier" sont des fichiers HTML statiques (réécritures), pas des routes Next.
export default function NotFound() {
  return (
    <>
      <style>{`
        html, body {
          padding: 0;
          margin: 0;
          width: 100%;
          min-height: 100vh;
        }
        body {
          display: flex;
          justify-content: center;
          align-items: center;
          background: #260029;
          color: #F6F0E6;
          font: 16px/1.6 "DM Sans", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
        }
        main {
          box-sizing: border-box;
          max-width: 520px;
          width: 100%;
          padding: 48px 24px;
          text-align: center;
        }
        .logo { width: 72px; height: 72px; object-fit: contain; margin: 0 auto 28px; display: block; }
        .code { color: #C9A96E; font-weight: 700; letter-spacing: .12em; font-size: 14px; margin: 0 0 10px; }
        h1 {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-weight: 600;
          font-size: 40px;
          line-height: 1.1;
          margin: 0 0 14px;
        }
        p.txt { color: #D9CDE0; margin: 0 0 30px; }
        .links { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
        .btn {
          display: inline-flex; align-items: center; justify-content: center;
          min-height: 50px; padding: 0 24px; border-radius: 999px;
          font-weight: 700; text-decoration: none;
        }
        .gold { background: #C9A96E; color: #260029; }
        .line { border: 1.5px solid #C9A96E; color: #F6F0E6; }
        .btn:focus-visible { outline: 3px solid #C9A96E; outline-offset: 3px; }
      `}</style>
      <main>
        <img className="logo" src="/installation/logo-blanc.png" alt="M&B by Reign" />
        <p className="code">ERREUR 404</p>
        <h1>Cette page n&apos;existe pas.</h1>
        <p className="txt">Le lien est peut-être ancien ou mal copié. Tu peux repartir d&apos;ici :</p>
        <div className="links">
          <a href="/" className="btn gold">Ma société à Dubaï</a>
          <a href="/immobilier" className="btn line">Immobilier avec DRN</a>
        </div>
      </main>
    </>
  );
}

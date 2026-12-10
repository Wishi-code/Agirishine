
from django.http import HttpResponse


def home(request):
    html = """
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>MavunoLink | Backend API</title>
        <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }

            body {
                font-family: Arial, sans-serif;
                background: #f4f7f2;
                color: #263528;
                min-height: 100vh;
                display: flex;
                flex-direction: column;
            }

            nav {
                padding: 24px 8%;
                display: flex;
                justify-content: space-between;
                align-items: center;
                background: white;
                border-bottom: 1px solid #e5ebdf;
            }

            .logo {
                font-size: 25px;
                font-weight: bold;
                color: #287a42;
            }

            .logo span { color: #d49a32; }

            .status {
                color: #287a42;
                background: #e8f5e9;
                padding: 9px 16px;
                border-radius: 30px;
                font-size: 13px;
                font-weight: bold;
            }

            main {
                flex: 1;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 60px 20px;
            }

            .hero {
                max-width: 760px;
                text-align: center;
            }

            .eyebrow {
                color: #287a42;
                font-size: 13px;
                font-weight: bold;
                letter-spacing: 2px;
                margin-bottom: 22px;
            }

            h1 {
                font-size: clamp(38px, 6vw, 60px);
                line-height: 1.15;
                margin-bottom: 22px;
                color: #203d29;
            }

            h1 span { color: #39894e; }

            .description {
                color: #68756a;
                font-size: 17px;
                line-height: 1.8;
                max-width: 600px;
                margin: 0 auto 35px;
            }

            .buttons {
                display: flex;
                justify-content: center;
                gap: 14px;
                flex-wrap: wrap;
            }

            .btn {
                text-decoration: none;
                padding: 15px 25px;
                border-radius: 8px;
                font-weight: bold;
            }

            .primary {
                background: #287a42;
                color: white;
            }

            .secondary {
                border: 1px solid #287a42;
                color: #287a42;
            }

            .info {
                margin: 55px auto 0;
                padding: 25px;
                background: white;
                border: 1px solid #e5ebdf;
                border-radius: 12px;
                max-width: 650px;
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 20px;
            }

            .info div { text-align: center; }

            .info strong {
                display: block;
                color: #287a42;
                margin-bottom: 8px;
            }

            .info small { color: #788279; }

            footer {
                text-align: center;
                padding: 22px;
                color: #879087;
                font-size: 13px;
            }

            @media (max-width: 500px) {
                nav { padding: 20px 5%; }
                .info { grid-template-columns: 1fr; }
            }
        </style>
    </head>
    <body>
        <nav>
            <div class="logo">Mavuno<span>Link.</span></div>
            <div class="status">● API SERVICE ONLINE</div>
        </nav>

        <main>
            <section class="hero">
                <p class="eyebrow">MAVUNOLINK DEVELOPER PORTAL</p>

                <h1>Connecting Farmers <span>to Markets.</span></h1>

                <p class="description">
                    Welcome to the MavunoLink backend service.
                    Our platform connects farmers and buyers through
                    a simple, accessible digital agricultural marketplace.
                </p>

                <div class="buttons">
                    <a href="/api/produce/" class="btn primary">
                        Explore Produce API →
                    </a>
                    <a href="/admin/" class="btn secondary">
                        Admin Portal
                    </a>
                </div>

                <div class="info">
                    <div>
                        <strong>Produce</strong>
                        <small>Marketplace data</small>
                    </div>
                    <div>
                        <strong>Orders</strong>
                        <small>Order management</small>
                    </div>
                    <div>
                        <strong>Authentication</strong>
                        <small>Secure API access</small>
                    </div>
                </div>
            </section>
        </main>

        <footer>
            © 2026 MavunoLink. Connecting Farmers to Markets.
        </footer>
    </body>
    </html>
    """
    return HttpResponse(html)

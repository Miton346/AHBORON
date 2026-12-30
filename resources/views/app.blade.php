<!DOCTYPE html>
<html lang="bn">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title inertia>{{ config('app.name', 'AHBORON') }}</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/images/favicon-32.png">
    <link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png">
    <meta name="theme-color" content="#4A2F1E">
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Nunito:wght@400;600;700;800&family=Noto+Sans+Bengali:wght@400;600&display=swap" rel="stylesheet">
</head>
<body class="bg-ivory font-sans text-brown antialiased">
    @inertia
</body>
</html>

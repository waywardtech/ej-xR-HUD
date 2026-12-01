import QRCode from 'qrcode';
await QRCode.toFile('marker-demo.png','EJHUD:DEMO_01',{width:400,margin:4});
await QRCode.toFile('tests/fixtures/unrelated.png','https://example.invalid/not-a-project-marker',{width:400,margin:4});

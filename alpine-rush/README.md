# Alpine Rush

A 1.2 km Three.js road race for one or two riders. The models and landscape are procedural. The game requires WebGL 2 and internet access for the pinned libraries on jsDelivr.

## Run

From this directory run `python3 -m http.server 8080` and open http://localhost:8080. No build or backend is needed.

## Race

- Select a male or female rider. Both have the same performance.
- Use W to pedal, A/D to steer, S to brake and left Shift to sprint while pedalling. Release Shift to recharge. Ride over orange stripes for extra speed. Road edges slow you down.
- Split screen uses a shared keyboard. Player two uses arrows and Enter for sprint. Touch buttons control player one.
- Online, one rider creates a room. The other selects Join and enters the six digits. The race starts automatically. The host rides orange and the guest rides teal. Keep both tabs active. Exit or Escape returns to the lobby.

Online racing uses the public PeerJS signaling service and direct WebRTC data channels. Share codes only with trusted friends. Peers may learn network addresses. No dedicated TURN relay is configured, so restrictive networks may prevent joining. The host calculates both positions and the finish order. This is for casual races.

## Vercel

Deploy only the alpine-rush directory from the game/alpine-rush branch. From that directory run `npx vercel --prod` with an authenticated Vercel account, create a separate project, choose Other and keep the static defaults. For Git integration use alpine-rush as the root directory and select the game branch for deployment. The existing repository root is an unrelated backend.

## Browser checks

Check rider changes before starting, test both split-screen controls, and verify that the winner matches on two devices. Disconnect a rider mid-race to check lobby recovery. Repeat on a touch device.

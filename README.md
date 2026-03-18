# Decentralized Voting dApp (Remix + Alchemy)

Simple blockchain voting app where each wallet can vote exactly once.

## Stack

- Solidity smart contract (deploy with Remix)
- MetaMask wallet login
- Sepolia network (Alchemy RPC)
- React + Ethers.js frontend

## Project Structure

- `contracts/Voting.sol` smart contract
- `frontend/` React dApp UI

## 1) Set Up Alchemy + MetaMask (Sepolia)

1. In MetaMask, switch to Sepolia test network.
2. In MetaMask network settings for Sepolia, RPC URL can be:

```text
https://eth-sepolia.g.alchemy.com/v2/<YOUR_ALCHEMY_API_KEY>
```

3. Fund your wallet with Sepolia ETH from a faucet.

## 2) Deploy Using Remix (No Hardhat)

1. Open Remix: https://remix.ethereum.org
2. Create file `Voting.sol` and paste the content from `contracts/Voting.sol`.
3. Go to **Solidity Compiler** tab:
	- Compiler version: `0.8.24`
	- Click **Compile Voting.sol**
4. Go to **Deploy & Run Transactions** tab:
	- Environment: **Injected Provider - MetaMask**
	- Confirm MetaMask is on **Sepolia**
	- Constructor input (example):

```json
["Alice","Bob","Charlie"]
```

5. Click **Deploy** and confirm in MetaMask.
6. Copy deployed contract address from Remix.

## 3) Connect Frontend to Deployed Contract

Open `frontend/src/contract.js` and set:

- `CONTRACT_ADDRESS` = your Remix deployed address

ABI is already included in this project.

## 4) Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the localhost URL shown by Vite and connect MetaMask.

## Notes

- One person = one wallet in this demo.
- For real identity-based voting, add anti-sybil identity verification.
- Keep private keys only in MetaMask. Do not store them in project files.

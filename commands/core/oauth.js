export const buildGitHubAuthURL = (clientId, state) => {
	return `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=http://localhost:4000/callback&state=${state}&scope=read:user user:email`;
};

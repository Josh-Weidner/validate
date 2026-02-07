interface DeployFile {
  file: string;
  data: string;
}

interface DeployResult {
  url: string;
  id: string;
}

export async function deployToVercel(
  files: DeployFile[],
  projectName: string
): Promise<DeployResult> {
  const token = process.env.VERCEL_TOKEN;
  if (!token) {
    throw new Error('VERCEL_TOKEN is not set');
  }

  const response = await fetch('https://api.vercel.com/v13/deployments', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: projectName,
      files: files.map((f) => ({
        file: f.file,
        data: f.data,
      })),
      projectSettings: {
        framework: null,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Vercel deploy failed: ${error}`);
  }

  const result = await response.json();
  return {
    url: `https://${result.url}`,
    id: result.id,
  };
}

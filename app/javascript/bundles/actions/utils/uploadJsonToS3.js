import axios from 'axios';

const uploadToS3 = ({ url, json, onProgress, onSuccess, onError, name }) => {
  return axios({
    method: 'PUT',
    url,
    data: JSON.stringify(json),
    headers: { 'Content-Type': 'application/json' },
    onUploadProgress: ({ loaded, total }) => (onProgress && onProgress({ percent: (loaded / total) * 100 }))
  })
    .then(() => (onSuccess && onSuccess({
      url: url.split(/[?#]/)[0],
      name
    })))
    .catch((error) => (onError && onError(error)));
};

const getPresignedURL = ({ name, url }) => {
  return axios({
    method: 'get',
    url,
    params: { file_name: name }
  })
    .then(({ data }) => {
      const { url } = data || {};

      if (!url) throw new Error('Presigned URL not found');
      return { url };
    });
};

export default ({ name, json, onError, onProgress, onSuccess, url }) => {

  getPresignedURL({ name, url })
    .then(({ url }) => {

      uploadToS3({
        url,
        json,
        onProgress,
        onError,
        onSuccess,
        name
      });
    })
    .catch((error) => onError(error));
}

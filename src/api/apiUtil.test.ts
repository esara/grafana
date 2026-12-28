import { getBackendSrv } from '@grafana/runtime';
import { ApiUtil } from './apiUtil';

jest.mock('@grafana/runtime', () => ({ getBackendSrv: jest.fn() }));

const mockPost = (response: unknown) =>
  (getBackendSrv as jest.Mock).mockReturnValue({ post: jest.fn().mockResolvedValue(response) });

describe('ApiUtil.postQuery', () => {
  it('returns the response when there are no errors', async () => {
    mockPost({ data: { issues: [] } });
    await expect(ApiUtil.postQuery({})).resolves.toEqual({ data: { issues: [] } });
  });

  it('rejects when the response carries GraphQL errors on a 200', async () => {
    mockPost({ data: null, errors: [{ message: 'not authorized' }, { message: 'bad scope' }] });
    await expect(ApiUtil.postQuery({})).rejects.toThrow('not authorized; bad scope');
  });
});

describe('ApiUtil.toErrorMessage', () => {
  it('reads backend errors, Errors and falls back', () => {
    expect(ApiUtil.toErrorMessage({ data: { error: 'Bad', message: 'boom' } })).toBe('Bad: boom');
    expect(ApiUtil.toErrorMessage(new Error('x'))).toBe('x');
    expect(ApiUtil.toErrorMessage({}, 'fallback')).toBe('fallback');
  });
});

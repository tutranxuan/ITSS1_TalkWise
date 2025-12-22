import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/RegisterScreen.css';

const RegisterScreen = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    displayName: '',
    password: '',
    passwordConfirm: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // 入力時にエラーをクリア
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // メールアドレスのバリデーション
    if (!formData.email) {
      newErrors.email = 'メールアドレスを入力してください';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'メールアドレスの形式が正しくありません';
    }

    // 表示名のバリデーション
    if (!formData.displayName) {
      newErrors.displayName = '表示名を入力してください';
    }

    // パスワードのバリデーション
    if (!formData.password) {
      newErrors.password = 'パスワードを入力してください';
    } else if (formData.password.length < 6) {
      newErrors.password = 'パスワードは6文字以上で入力してください';
    }

    // パスワード確認のバリデーション
    if (!formData.passwordConfirm) {
      newErrors.passwordConfirm = 'パスワード(確認)を入力してください';
    } else if (formData.password !== formData.passwordConfirm) {
      newErrors.passwordConfirm = 'パスワードが一致しません';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('http://localhost:3001/api/auth/register', formData);
      
      if (response.data.success) {
        setMessage(response.data.message);
        // 登録成功後、フォームをリセット
        setFormData({
          email: '',
          displayName: '',
          password: '',
          passwordConfirm: ''
        });
        // ログイン画面への遷移などの処理をここに追加
      }
    } catch (error) {
      if (error.response && error.response.data) {
        setMessage(error.response.data.message || '登録に失敗しました');
      } else {
        setMessage('サーバーに接続できませんでした');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <div className="register-header">
          <Link to="/" className="back-link">← トップページに戻る</Link>
          <h1 className="register-title">新規登録</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="email">メールアドレス</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="メールアドレスを入力"
              className={errors.email ? 'input-error' : ''}
              disabled={loading}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="displayName">表示名</label>
            <input
              type="text"
              id="displayName"
              name="displayName"
              value={formData.displayName}
              onChange={handleChange}
              placeholder="表示名(公開される名前)を入力"
              className={errors.displayName ? 'input-error' : ''}
              disabled={loading}
            />
            {errors.displayName && <span className="error-message">{errors.displayName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">パスワード</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="パスワード(6文字以上推奨)"
              className={errors.password ? 'input-error' : ''}
              disabled={loading}
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="passwordConfirm">パスワード(確認)</label>
            <input
              type="password"
              id="passwordConfirm"
              name="passwordConfirm"
              value={formData.passwordConfirm}
              onChange={handleChange}
              placeholder="もう一度入力"
              className={errors.passwordConfirm ? 'input-error' : ''}
              disabled={loading}
            />
            {errors.passwordConfirm && <span className="error-message">{errors.passwordConfirm}</span>}
          </div>

          <button type="submit" className="register-button" disabled={loading}>
            {loading ? '登録中...' : '登録する'}
          </button>

          {message && (
            <div className={`message ${message.includes('完了') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}
        </form>

        <p className="register-note">
          ※これはフロントエンドのテンプレートです。サーバー側の設定を確認してください。
        </p>
      </div>
    </div>
  );
};

export default RegisterScreen;
